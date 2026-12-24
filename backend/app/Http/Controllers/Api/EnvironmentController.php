<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class EnvironmentController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $lat = (float) $request->query('lat', 19.076);
        $lng = (float) $request->query('lng', 72.8777);

        $city = 'Mumbai';
        $temp = null;
        $condition = 'Unavailable';
        $aqi = null;
        $aqiSource = 'none';
        $station = null;

        $cityCandidates = [$city];

        // 0. Reverse geocode city name candidates so govt CPCB API matches city (not just suburb)
        try {
            $geoRes = Http::timeout(8)
                ->withHeaders(['User-Agent' => 'SmartCityDashboard/1.0'])
                ->get('https://nominatim.openstreetmap.org/reverse', [
                    'format' => 'json',
                    'lat' => $lat,
                    'lon' => $lng,
                ]);

            if ($geoRes->ok()) {
                $addr = $geoRes->json('address', []);
                $candidates = array_filter([
                    $addr['city'] ?? null,
                    $addr['state_district'] ?? null,
                    $addr['county'] ?? null,
                    $addr['town'] ?? null,
                    $addr['suburb'] ?? null,
                ]);
                // Strip suffixes like " District" / " Taluka"
                $cleaned = array_map(
                    fn ($name) => trim(preg_replace('/\s+(District|Taluka|Subdistrict)$/i', '', $name)),
                    $candidates
                );
                $cityCandidates = array_values(array_unique(array_filter($cleaned)));
                if (! empty($cityCandidates)) {
                    $city = $cityCandidates[0];
                }
            }
        } catch (\Throwable) {
            // Keep default city
        }

        // 0b. Official Govt of India CPCB API via data.gov.in (when DATA_GOV_IN_API_KEY is set)
        $govKey = config('services.data_gov_in.key');
        if ($govKey) {
            foreach ($cityCandidates as $candidateCity) {
                try {
                    $govRes = Http::timeout(8)->get('https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69', [
                        'api-key' => $govKey,
                        'format' => 'json',
                        'limit' => 500,
                        'filters[city]' => $candidateCity,
                    ]);

                    if (! $govRes->ok()) {
                        continue;
                    }

                    $records = $govRes->json('records', []);
                    if (empty($records)) {
                        continue;
                    }

                    // data.gov.in avg_value is the official CPCB sub-index per pollutant.
                    // Compute each station's AQI (max sub-index across its pollutants),
                    // then pick the nearest station to the user's coordinates.
                    $stations = [];
                    foreach ($records as $rec) {
                        $val = $rec['avg_value'] ?? null;
                        if (! is_numeric($val)) {
                            continue;
                        }
                        $sName = $rec['station'] ?? 'CPCB Station';
                        $sLat = isset($rec['latitude']) && is_numeric($rec['latitude']) ? (float) $rec['latitude'] : null;
                        $sLng = isset($rec['longitude']) && is_numeric($rec['longitude']) ? (float) $rec['longitude'] : null;

                        $pId = strtoupper($rec['pollutant_id'] ?? '');
                        $hasPm = ($pId === 'PM2.5' || $pId === 'PM10');

                        if (! isset($stations[$sName])) {
                            $stations[$sName] = [
                                'name' => $sName,
                                'lat' => $sLat,
                                'lng' => $sLng,
                                'maxAqi' => (float) $val,
                                'hasPm' => $hasPm,
                            ];
                        } else {
                            $stations[$sName]['maxAqi'] = max($stations[$sName]['maxAqi'], (float) $val);
                            $stations[$sName]['hasPm'] = $stations[$sName]['hasPm'] || $hasPm;
                        }
                    }

                    if (! empty($stations)) {
                        $city = $candidateCity;
                        $pmStations = array_filter($stations, fn ($st) => $st['hasPm']);
                        $pool = ! empty($pmStations) ? $pmStations : $stations;
                        $best = null;
                        $bestDist = INF;

                        foreach ($pool as $st) {
                            $dist = ($st['lat'] !== null && $st['lng'] !== null)
                                ? pow($st['lat'] - $lat, 2) + pow($st['lng'] - $lng, 2)
                                : INF;
                            if ($dist < $bestDist || $best === null) {
                                $bestDist = $dist;
                                $best = $st;
                            }
                        }

                        $aqi = (int) round($best['maxAqi']);
                        $station = $best['name'];
                        $aqiSource = 'cpcb-data-gov-in';
                        break;
                    }
                } catch (\Throwable) {
                    // Try next candidate
                }
            }
        }

        // 1. WeatherAPI.com (when WEATHERAPI_KEY is set — returns exact weather + AQI in one call)
        $weatherApiKey = config('services.weatherapi.key');
        if ($weatherApiKey) {
            try {
                $res = Http::timeout(8)->get('https://api.weatherapi.com/v1/current.json', [
                    'key' => $weatherApiKey,
                    'q' => "{$lat},{$lng}",
                    'aqi' => 'yes',
                ]);

                if ($res->ok()) {
                    $tempC = $res->json('current.temp_c');
                    $cond = $res->json('current.condition.text');
                    $locName = $res->json('location.name');
                    $pm25 = $res->json('current.air_quality.pm2_5');
                    $epaIndex = $res->json('current.air_quality.us-epa-index');

                    if ($locName) {
                        $city = $locName;
                    }
                    if ($tempC !== null) {
                        $temp = round($tempC).'°C';
                    }
                    if ($cond) {
                        $condition = $cond;
                    }
                    if ($pm25 !== null) {
                        $aqi = $this->computeUsAqiFromPm25((float) $pm25);
                        $aqiSource = 'weatherapi';
                    } elseif ($epaIndex !== null) {
                        $aqiSource = 'weatherapi';
                    }
                }
            } catch (\Throwable) {
                // Fall through to WAQI / Open-Meteo
            }
        }

        // 2. Live weather from Open-Meteo (if not already populated)
        if ($temp === null) {
            try {
                $weatherRes = Http::timeout(8)->get('https://api.open-meteo.com/v1/forecast', [
                    'latitude' => $lat,
                    'longitude' => $lng,
                    'current' => 'temperature_2m,relative_humidity_2m,weather_code',
                ]);

                if ($weatherRes->ok()) {
                    $t = $weatherRes->json('current.temperature_2m');
                    $code = $weatherRes->json('current.weather_code');
                    if ($t !== null) {
                        $temp = round($t).'°C';
                    }
                    if ($code !== null) {
                        $condition = $this->weatherCondition((int) $code);
                    }
                }
            } catch (\Throwable) {
                // Keep defaults
            }
        }

        // 3. Ground-station AQI from WAQI API (when WAQI_API_TOKEN is set)
        $waqiToken = config('services.waqi.token');
        if ($waqiToken && $aqi === null) {
            try {
                $waqiRes = Http::timeout(8)->get(
                    "https://api.waqi.info/feed/geo:{$lat};{$lng}/",
                    ['token' => $waqiToken]
                );

                if ($waqiRes->ok() && $waqiRes->json('status') === 'ok') {
                    $val = $waqiRes->json('data.aqi');
                    if (is_numeric($val)) {
                        $aqi = (int) round($val);
                        $station = $waqiRes->json('data.city.name');
                        $aqiSource = 'waqi';
                    }
                }
            } catch (\Throwable) {
                // Fall back to Open-Meteo below
            }
        }

        // 4. Fallback AQI from Open-Meteo US AQI (matches most weather apps / Google)
        if ($aqi === null) {
            try {
                $aqRes = Http::timeout(8)->get('https://air-quality-api.open-meteo.com/v1/air-quality', [
                    'latitude' => $lat,
                    'longitude' => $lng,
                    'current' => 'us_aqi,pm2_5,pm10',
                ]);

                if ($aqRes->ok()) {
                    $usAqi = $aqRes->json('current.us_aqi');
                    if ($usAqi !== null) {
                        $aqi = (int) round($usAqi);
                        $aqiSource = 'open-meteo-us';
                    } elseif ($aqRes->json('current.pm2_5') !== null) {
                        $aqi = $this->computeUsAqiFromPm25((float) $aqRes->json('current.pm2_5'));
                        $aqiSource = 'open-meteo-pm25';
                    }
                }
            } catch (\Throwable) {
                // Keep null
            }
        }

        return response()->json([
            'success' => true,
            'city' => $city,
            'temp' => $temp ?? 'N/A',
            'condition' => $condition,
            'aqi' => $aqi,
            'aqiText' => $aqi !== null ? $this->aqiLabel($aqi) : 'Unavailable',
            'aqiSource' => $aqiSource,
            'station' => $station,
        ]);
    }

    private function weatherCondition(int $code): string
    {
        return match (true) {
            $code === 0 => 'Clear Sky',
            $code <= 3 => 'Partly Cloudy',
            $code <= 48 => 'Foggy',
            $code <= 57 => 'Drizzle',
            $code <= 67 => 'Rainy',
            $code <= 77 => 'Snow',
            $code <= 82 => 'Rain Showers',
            $code <= 99 => 'Thunderstorm',
            default => 'Unknown',
        };
    }

    private function calcSubIndex(float $value, array $breakpoints): float
    {
        foreach ($breakpoints as [$cLow, $cHigh, $iLow, $iHigh]) {
            if ($value >= $cLow && $value <= $cHigh) {
                return (($iHigh - $iLow) / ($cHigh - $cLow)) * ($value - $cLow) + $iLow;
            }
        }

        return $value > end($breakpoints)[1] ? 500 : 0;
    }

    private function computeIndianAqi(?float $pm25, ?float $pm10): int
    {
        $pm25Bp = [
            [0, 30, 0, 50],
            [30, 60, 51, 100],
            [60, 90, 101, 200],
            [90, 120, 201, 300],
            [120, 250, 301, 400],
            [250, 500, 401, 500],
        ];
        $pm10Bp = [
            [0, 50, 0, 50],
            [50, 100, 51, 100],
            [100, 250, 101, 200],
            [250, 350, 201, 300],
            [350, 430, 301, 400],
            [430, 600, 401, 500],
        ];

        $sub25 = $pm25 !== null ? $this->calcSubIndex($pm25, $pm25Bp) : 0;
        $sub10 = $pm10 !== null ? $this->calcSubIndex($pm10, $pm10Bp) : 0;

        return (int) round(max($sub25, $sub10));
    }

    private function computeUsAqiFromPm25(float $pm25): int
    {
        $bp = [
            [0.0, 9.0, 0, 50],
            [9.1, 35.4, 51, 100],
            [35.5, 55.4, 101, 150],
            [55.5, 125.4, 151, 200],
            [125.5, 225.4, 201, 300],
            [225.5, 500.4, 301, 500],
        ];

        return (int) round($this->calcSubIndex($pm25, $bp));
    }

    private function aqiLabel(int $aqi): string
    {
        return match (true) {
            $aqi <= 50 => 'Good',
            $aqi <= 100 => 'Moderate',
            $aqi <= 150 => 'Sensitive',
            $aqi <= 200 => 'Unhealthy',
            $aqi <= 300 => 'Very Unhealthy',
            default => 'Hazardous',
        };
    }
}
