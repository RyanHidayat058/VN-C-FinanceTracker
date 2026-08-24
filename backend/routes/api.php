<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WishlistController;

// Public Auth routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Public export route (uses token query param fallback inside the controller action)
Route::get('/transactions/export', [TransactionController::class, 'exportCSV']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // User profile actions
    Route::get('/user', [UserController::class, 'profile']);
    Route::post('/user/update', [UserController::class, 'updateProfile']);
    Route::post('/user/upload-photo', [UserController::class, 'uploadAvatar']);
    Route::post('/user/update-password', [UserController::class, 'updatePassword']);
    Route::delete('/user', [UserController::class, 'deleteAccount']);

    // Transactions CRUD
    Route::apiResource('/transactions', TransactionController::class);

    // Wishlists CRUD
    Route::apiResource('/wishlists', WishlistController::class);
});
