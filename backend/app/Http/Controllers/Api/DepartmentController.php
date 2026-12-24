<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\JsonResponse;

class DepartmentController extends Controller
{
    public function index(): JsonResponse
    {
        $departments = Department::orderBy('name')->get()->map(fn (Department $d) => [
            'id' => $d->id,
            '_id' => (string) $d->id,
            'name' => $d->name,
            'headEmail' => $d->head_email,
            'phone' => $d->phone,
        ]);

        return response()->json([
            'success' => true,
            'departments' => $departments,
        ]);
    }
}
