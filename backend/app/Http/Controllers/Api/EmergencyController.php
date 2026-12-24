<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Emergency;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmergencyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Emergency::with('citizen')->latest();

        if ($request->user()->role === 'citizen') {
            $query->where('citizen_id', $request->user()->id);
        }

        return response()->json([
            'success' => true,
            'emergencies' => $query->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'emergencyType' => ['required', 'string', 'in:ambulance,police,fire,disaster'],
            'latitude' => ['required', 'numeric'],
            'longitude' => ['required', 'numeric'],
        ]);

        $emergency = Emergency::create([
            'citizen_id' => $request->user()->id,
            'emergency_type' => $validated['emergencyType'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'status' => 'active',
        ]);

        return response()->json([
            'success' => true,
            'emergency' => $emergency,
        ], 201);
    }

    public function resolve(Emergency $emergency): JsonResponse
    {
        $emergency->update(['status' => 'resolved']);

        return response()->json([
            'success' => true,
            'emergency' => $emergency,
        ]);
    }
}
