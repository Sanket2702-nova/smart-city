<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\Department;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Complaint::with(['citizen', 'officer', 'department'])->latest();

        if ($user->role === 'citizen') {
            $query->where('citizen_id', $user->id);
        } elseif ($user->role === 'officer') {
            $query->where('officer_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        $complaints = $query->get()->map(fn (Complaint $c) => $c->toApiArray());

        return response()->json([
            'success' => true,
            'complaints' => $complaints,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'category' => ['required', 'string', 'in:garbage,water,road,light,traffic,parking,toilet,sewage,pollution,others'],
            'priority' => ['sometimes', 'string', 'in:critical,high,medium,low'],
            'location' => ['required', 'array'],
            'location.address' => ['required', 'string'],
            'location.latitude' => ['required', 'numeric'],
            'location.longitude' => ['required', 'numeric'],
            'imageUrl' => ['nullable', 'string', 'max:2048'],
        ]);

        $dept = Department::where('name', $validated['category'])->first();

        $complaint = Complaint::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'priority' => $validated['priority'] ?? 'medium',
            'status' => 'pending',
            'location_address' => $validated['location']['address'],
            'location_latitude' => $validated['location']['latitude'],
            'location_longitude' => $validated['location']['longitude'],
            'image_url' => $validated['imageUrl'] ?? '',
            'citizen_id' => $request->user()->id,
            'department_id' => $dept?->id,
        ]);

        $complaint->load(['citizen', 'officer', 'department']);

        return response()->json([
            'success' => true,
            'complaint' => $complaint->toApiArray(),
        ], 201);
    }

    public function show(Request $request, Complaint $complaint): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'citizen' && $complaint->citizen_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized to view this complaint',
            ], 403);
        }

        $complaint->load(['citizen', 'officer', 'department']);

        return response()->json([
            'success' => true,
            'complaint' => $complaint->toApiArray(),
        ]);
    }

    public function updateStatus(Request $request, Complaint $complaint): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'officer' && $complaint->officer_id && $complaint->officer_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized to resolve this complaint',
            ], 403);
        }

        $validated = $request->validate([
            'status' => ['sometimes', 'string', 'in:pending,assigned,in-progress,resolved'],
            'completionNotes' => ['nullable', 'string'],
            'completionImageUrl' => ['nullable', 'string', 'max:2048'],
        ]);

        if (isset($validated['status'])) {
            $complaint->status = $validated['status'];
        }

        if ($complaint->status === 'resolved') {
            $complaint->completion_notes = $validated['completionNotes'] ?? $complaint->completion_notes;
            $complaint->completion_image_url = $validated['completionImageUrl'] ?? $complaint->completion_image_url;
            $complaint->resolved_at = now();
        }

        $complaint->save();
        $complaint->load(['citizen', 'officer', 'department']);

        return response()->json([
            'success' => true,
            'complaint' => $complaint->toApiArray(),
        ]);
    }

    public function assign(Request $request, Complaint $complaint): JsonResponse
    {
        $validated = $request->validate([
            'departmentId' => ['nullable', 'integer', 'exists:departments,id'],
            'officerId' => ['nullable', 'integer', 'exists:users,id'],
            'priority' => ['nullable', 'string', 'in:critical,high,medium,low'],
        ]);

        if (array_key_exists('departmentId', $validated) && $validated['departmentId'] !== null) {
            $complaint->department_id = $validated['departmentId'];
        }
        if (array_key_exists('officerId', $validated) && $validated['officerId'] !== null) {
            $complaint->officer_id = $validated['officerId'];
        }
        if (! empty($validated['priority'])) {
            $complaint->priority = $validated['priority'];
        }

        $complaint->status = 'assigned';
        $complaint->save();
        $complaint->load(['citizen', 'officer', 'department']);

        return response()->json([
            'success' => true,
            'complaint' => $complaint->toApiArray(),
        ]);
    }

    public function destroy(Complaint $complaint): JsonResponse
    {
        $complaint->delete();

        return response()->json([
            'success' => true,
            'message' => 'Complaint deleted successfully',
        ]);
    }

    public function kpis(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'stats' => [
                'total' => Complaint::count(),
                'pending' => Complaint::where('status', 'pending')->count(),
                'assigned' => Complaint::where('status', 'assigned')->count(),
                'inProgress' => Complaint::where('status', 'in-progress')->count(),
                'resolved' => Complaint::where('status', 'resolved')->count(),
                'activeUsers' => User::count(),
            ],
        ]);
    }
}
