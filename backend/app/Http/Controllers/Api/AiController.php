<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AiController extends Controller
{
    public function triage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string'],
        ]);

        $description = $validated['description'];
        $apiKey = config('services.gemini.api_key');

        if ($apiKey) {
            try {
                $prompt = sprintf(
                    'You are a Smart City dispatch assistant. Analyze the following grievance: "%s". Respond with a JSON object containing the fields: "category" (must be one of: "garbage", "water", "road", "light", "traffic", "parking", "toilet", "sewage", "pollution", "others") and "priority" (must be one of: "critical", "high", "medium", "low"). Give only JSON output.',
                    $description
                );

                $response = Http::timeout(10)->post(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}",
                    ['contents' => [['parts' => [['text' => $prompt]]]]]
                );

                $text = $response->json('candidates.0.content.parts.0.text', '');
                $start = strpos($text, '{');
                $end = strrpos($text, '}');

                if ($start !== false && $end !== false) {
                    $parsed = json_decode(substr($text, $start, $end - $start + 1), true);
                    if (is_array($parsed) && isset($parsed['category'], $parsed['priority'])) {
                        return response()->json([
                            'success' => true,
                            'classification' => [
                                'category' => $parsed['category'],
                                'priority' => $parsed['priority'],
                                'confidence' => 0.95,
                            ],
                        ]);
                    }
                }
            } catch (\Throwable) {
                // Fall through to local heuristic triage
            }
        }

        return response()->json([
            'success' => true,
            'classification' => $this->heuristicTriage($description),
        ]);
    }

    public function chatbot(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string'],
        ]);

        $message = $validated['message'];
        $apiKey = config('services.gemini.api_key');

        if ($apiKey) {
            try {
                $prompt = "You are the Smart City AI Virtual Assistant for Mumbai. Help this user with their question: \"{$message}\". Keep response friendly, structured, and short (under 4 sentences).";

                $response = Http::timeout(10)->post(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}",
                    ['contents' => [['parts' => [['text' => $prompt]]]]]
                );

                $reply = trim($response->json('candidates.0.content.parts.0.text', ''));
                if ($reply !== '') {
                    return response()->json([
                        'success' => true,
                        'reply' => $reply,
                    ]);
                }
            } catch (\Throwable) {
                // Fall through to local dialogue fallback
            }
        }

        $input = strtolower(trim($message));
        $reply = 'I am the Smart City AI assistant. I can help you report garbage, water blockages, street lights, or potholes, or show SLA response timelines. What would you like to resolve?';

        if (preg_match('/^(hi|hello|hey|namaste|good\s+(morning|afternoon|evening))\b/', $input)) {
            $reply = 'Hello! How can I help you today? You can ask about filing a complaint, checking resolution timelines (SLAs), or using Emergency SOS.';
        } elseif (str_contains($input, 'thank')) {
            $reply = "You're welcome! Let me know if you need help with any other civic issue.";
        } elseif (str_contains($input, 'pothole') || str_contains($input, 'road')) {
            $reply = 'Pothole complaints are assigned to the Roads & Highway department. The standard SLA resolution time is 48 hours after validation.';
        } elseif (str_contains($input, 'light') || str_contains($input, 'lamp')) {
            $reply = 'Street lighting faults are assigned to the Street Lighting cell. Standard repair SLA is 24 to 48 hours after verification.';
        } elseif (str_contains($input, 'garbage') || str_contains($input, 'trash') || str_contains($input, 'waste') || str_contains($input, 'smell')) {
            $reply = 'Sanitation grievances are routed directly to the Ward Waste Officer. Cleanups usually happen within 24 hours of dispatch.';
        } elseif (str_contains($input, 'water') || str_contains($input, 'sewage') || str_contains($input, 'drain') || str_contains($input, 'leak')) {
            $reply = 'Water leakage and clogged sewage pipelines receive high prioritization. Emergency plumbing teams dispatch within 12 hours.';
        } elseif (str_contains($input, 'traffic') || str_contains($input, 'signal') || str_contains($input, 'parking')) {
            $reply = 'Traffic signal and illegal parking issues are routed to the Traffic & Parking cell for ward-level enforcement.';
        } elseif (str_contains($input, 'emergency') || str_contains($input, 'accident') || str_contains($input, 'sos')) {
            $reply = 'If there is an active emergency, please click the SOS button in the emergency panel to alert the Ambulance, Police, or Fire dispatch team immediately.';
        }

        return response()->json([
            'success' => true,
            'reply' => $reply,
        ]);
    }

    private function heuristicTriage(string $description): array
    {
        $text = strtolower($description);

        if ($this->containsAny($text, ['garbage', 'trash', 'dump', 'clean', 'waste'])) {
            return ['category' => 'garbage', 'priority' => 'medium', 'confidence' => 0.92];
        }
        if ($this->containsAny($text, ['pothole', 'road', 'crack', 'highway'])) {
            $isHigh = $this->containsAny($text, ['accident', 'dangerous', 'broke']);
            return ['category' => 'road', 'priority' => $isHigh ? 'high' : 'medium', 'confidence' => 0.88];
        }
        if ($this->containsAny($text, ['water', 'leakage', 'pipe', 'flood', 'drain', 'leak'])) {
            $isCritical = $this->containsAny($text, ['flooding', 'burst']);
            return ['category' => 'water', 'priority' => $isCritical ? 'critical' : 'high', 'confidence' => 0.90];
        }
        if ($this->containsAny($text, ['light', 'dark', 'bulb', 'streetlight'])) {
            return ['category' => 'light', 'priority' => 'medium', 'confidence' => 0.85];
        }
        if ($this->containsAny($text, ['traffic', 'signal', 'jam', 'car'])) {
            return ['category' => 'traffic', 'priority' => 'medium', 'confidence' => 0.87];
        }
        if ($this->containsAny($text, ['park', 'illegal', 'vehicle', 'blocking'])) {
            return ['category' => 'parking', 'priority' => 'low', 'confidence' => 0.80];
        }
        if ($this->containsAny($text, ['toilet', 'smell', 'washroom', 'dirty'])) {
            return ['category' => 'toilet', 'priority' => 'low', 'confidence' => 0.83];
        }
        if ($this->containsAny($text, ['sewage', 'drainage', 'gutters', 'gutter'])) {
            return ['category' => 'sewage', 'priority' => 'high', 'confidence' => 0.89];
        }
        if ($this->containsAny($text, ['pollution', 'smoke', 'chemical', 'industry'])) {
            return ['category' => 'pollution', 'priority' => 'high', 'confidence' => 0.86];
        }

        return ['category' => 'others', 'priority' => 'low', 'confidence' => 0.50];
    }

    private function containsAny(string $haystack, array $needles): bool
    {
        foreach ($needles as $needle) {
            if (str_contains($haystack, $needle)) {
                return true;
            }
        }

        return false;
    }
}
