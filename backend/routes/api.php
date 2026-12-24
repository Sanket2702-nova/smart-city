<?php

use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ComplaintController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\EmergencyController;
use App\Http\Controllers\Api\EnvironmentController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'message' => 'Welcome to the Smart City Dashboard API (Laravel)',
    'status' => 'online',
    'version' => '1.0.0',
]));

Route::get('/environment', [EnvironmentController::class, 'show']);

// Auth routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Complaints
    Route::get('/complaints/stats/kpis', [ComplaintController::class, 'kpis']);
    Route::get('/complaints', [ComplaintController::class, 'index']);
    Route::post('/complaints', [ComplaintController::class, 'store'])->middleware('role:citizen');
    Route::get('/complaints/{complaint}', [ComplaintController::class, 'show']);
    Route::patch('/complaints/{complaint}/status', [ComplaintController::class, 'updateStatus'])->middleware('role:officer,admin,superadmin');
    Route::patch('/complaints/{complaint}/assign', [ComplaintController::class, 'assign'])->middleware('role:admin,superadmin');
    Route::delete('/complaints/{complaint}', [ComplaintController::class, 'destroy'])->middleware('role:admin,superadmin');

    // Departments
    Route::get('/departments', [DepartmentController::class, 'index']);

    // Emergencies (SOS)
    Route::get('/emergencies', [EmergencyController::class, 'index']);
    Route::post('/emergencies', [EmergencyController::class, 'store']);
    Route::patch('/emergencies/{emergency}/resolve', [EmergencyController::class, 'resolve'])->middleware('role:officer,admin,superadmin');

    // AI Assistant & Triage
    Route::post('/ai/triage', [AiController::class, 'triage']);
    Route::post('/ai/chatbot', [AiController::class, 'chatbot']);
});
