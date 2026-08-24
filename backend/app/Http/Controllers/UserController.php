<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Get the authenticated user profile.
     */
    public function profile(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * Update the authenticated user profile details.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name' => 'required|string|max:255',
            'username' => [
                'required',
                'string',
                'alpha_dash',
                'max:30',
                Rule::unique('users')->ignore($user->id),
            ],
        ]);

        $user->name = $request->input('name');
        $user->username = strtolower($request->input('username'));
        $user->save();

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'user' => $user
        ]);
    }

    /**
     * Upload and update user avatar photo.
     */
    public function uploadAvatar(Request $request)
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $user = $request->user();

        if ($request->hasFile('avatar')) {
            // Delete old avatar if it exists in local public storage
            if ($user->avatar && str_starts_with($user->avatar, '/storage/')) {
                $oldPath = str_replace('/storage/', '', $user->avatar);
                Storage::disk('public')->delete($oldPath);
            }

            // Save new avatar
            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = '/storage/' . $path;
            $user->save();

            return response()->json([
                'message' => 'Foto profil berhasil diperbarui.',
                'avatar_url' => $user->avatar,
                'user' => $user
            ]);
        }

        return response()->json(['message' => 'File gambar tidak ditemukan.'], 400);
    }

    /**
     * Update the authenticated user password.
     */
    public function updatePassword(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6|different:current_password',
        ]);

        if (!Hash::check($request->input('current_password'), $user->password)) {
            return response()->json([
                'message' => 'Password saat ini salah.'
            ], 422);
        }

        $user->password = Hash::make($request->input('new_password'));
        $user->save();

        return response()->json([
            'message' => 'Password berhasil diperbarui.'
        ]);
    }

    /**
     * Permanently delete the user account and associated data.
     */
    public function deleteAccount(Request $request)
    {
        $user = $request->user();

        // Delete avatar if exists
        if ($user->avatar && str_starts_with($user->avatar, '/storage/')) {
            $oldPath = str_replace('/storage/', '', $user->avatar);
            Storage::disk('public')->delete($oldPath);
        }

        // Revoke tokens
        $user->tokens()->delete();

        // Delete user (cascade will remove transactions and wishlists automatically via MySQL)
        $user->delete();

        return response()->json([
            'message' => 'Akun dan semua data terkait berhasil dihapus secara permanen.'
        ]);
    }
}
