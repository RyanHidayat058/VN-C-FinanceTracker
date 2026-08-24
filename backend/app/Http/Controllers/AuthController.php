<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Http;
use Carbon\Carbon;

class AuthController extends Controller
{
    /**
     * Register a new user and generate an activation OTP.
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255',
            'username' => 'required|string|alpha_dash|max:30',
            'password' => 'required|string|min:6',
        ]);

        $email = strtolower($request->input('email'));
        $username = strtolower($request->input('username'));

        if (!str_ends_with($email, '@gmail.com')) {
            return response()->json(['message' => 'Hanya alamat email dengan domain @gmail.com yang diperbolehkan.'], 422);
        }

        // Check if an active user already exists with this email
        $existingEmailUser = User::where('email', $email)->first();
        if ($existingEmailUser) {
            if ($existingEmailUser->is_active) {
                return response()->json(['message' => 'Email ini sudah terdaftar.'], 422);
            } else {
                // Delete the unverified user to allow re-registration
                $existingEmailUser->delete();
            }
        }

        // Check if an active user already exists with this username
        $existingUsernameUser = User::where('username', $username)->first();
        if ($existingUsernameUser) {
            if ($existingUsernameUser->is_active) {
                return response()->json(['message' => 'Username ini sudah digunakan.'], 422);
            } else {
                // Delete the unverified user to allow re-registration
                $existingUsernameUser->delete();
            }
        }

        $otpCode = str_pad(mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);
        $otpExpiresAt = Carbon::now()->addMinutes(15);

        $user = User::create([
            'name' => $request->input('name'),
            'email' => $email,
            'username' => $username,
            'password' => Hash::make($request->input('password')),
            'is_active' => false,
            'otp_code' => $otpCode,
            'otp_expires_at' => $otpExpiresAt,
        ]);

        // Send OTP via Log-driven Email
        try {
            Mail::raw("Halo {$user->name},\n\nTerima kasih telah mendaftar di VN&C. Kode OTP aktivasi akun Anda adalah: {$otpCode}\n\nKode ini berlaku selama 15 menit.", function ($message) use ($user) {
                $message->to($user->email)
                        ->subject('Kode OTP Aktivasi Akun - VN&C');
            });
            Log::info("OTP Aktivasi Akun untuk {$user->email}: {$otpCode}");
        } catch (\Exception $e) {
            Log::error("Gagal mengirim email OTP: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Registrasi berhasil! Kode OTP telah dikirimkan ke email Anda.',
            'email' => $user->email
        ], 200);
    }

    /**
     * Verify OTP to activate the user account.
     */
    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'otp_code' => 'required|string|size:6',
        ]);

        $user = User::where('email', $request->input('email'))
                    ->where('otp_code', $request->input('otp_code'))
                    ->first();

        if (!$user || Carbon::parse($user->otp_expires_at)->isPast()) {
            return response()->json([
                'message' => 'Kode OTP tidak valid atau telah kedaluwarsa.'
            ], 400);
        }

        // Activate user
        $user->is_active = true;
        $user->otp_code = null;
        $user->otp_expires_at = null;
        $user->save();

        return response()->json([
            'message' => 'Akun berhasil diaktifkan! Silakan masuk ke akun Anda.'
        ], 200);
    }

    /**
     * Authenticate user (normal login via email or username).
     */
    public function login(Request $request)
    {
        $request->validate([
            'login' => 'required|string',
            'password' => 'required|string',
        ]);

        $login = $request->input('login');
        $user = User::where('email', $login)
                    ->orWhere('username', $login)
                    ->first();

        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            return response()->json([
                'message' => 'Username/Email atau password salah.'
            ], 401);
        }

        if (!$user->is_active) {
            // Re-send OTP
            $otpCode = str_pad(mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);
            $user->otp_code = $otpCode;
            $user->otp_expires_at = Carbon::now()->addMinutes(15);
            $user->save();

            try {
                Mail::raw("Kode OTP aktivasi akun Anda adalah: {$otpCode}", function ($message) use ($user) {
                    $message->to($user->email)->subject('Kode OTP Aktivasi Akun');
                });
                Log::info("OTP Resend untuk {$user->email}: {$otpCode}");
            } catch (\Exception $e) {}

            return response()->json([
                'message' => 'Akun Anda belum aktif. Kode OTP baru telah dikirimkan ke email Anda.',
                'needs_otp' => true,
                'email' => $user->email
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login sukses',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ], 200);
    }

    /**
     * Request a password reset OTP.
     */
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|string|email']);

        $user = User::where('email', $request->input('email'))->first();

        // Standard response regardless of existence to prevent enumeration
        if ($user) {
            $resetOtp = str_pad(mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);
            $user->reset_otp_code = $resetOtp;
            $user->reset_otp_expires_at = Carbon::now()->addMinutes(15);
            $user->save();

            try {
                Mail::raw("Halo {$user->name},\n\nAnda meminta reset password. Kode OTP reset password Anda adalah: {$resetOtp}\n\nKode ini berlaku selama 15 menit.", function ($message) use ($user) {
                    $message->to($user->email)->subject('Kode OTP Reset Password');
                });
                Log::info("OTP Reset Password untuk {$user->email}: {$resetOtp}");
            } catch (\Exception $e) {
                Log::error("Gagal mengirim email reset password: " . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'Jika email Anda terdaftar, kode OTP untuk mereset password telah dikirimkan.'
        ], 200);
    }

    /**
     * Reset password using OTP.
     */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'reset_otp_code' => 'required|string|size:6',
            'password' => 'required|string|min:6',
        ]);

        $user = User::where('email', $request->input('email'))
                    ->where('reset_otp_code', $request->input('reset_otp_code'))
                    ->first();

        if (!$user || Carbon::parse($user->reset_otp_expires_at)->isPast()) {
            return response()->json([
                'message' => 'Kode OTP tidak valid atau telah kedaluwarsa.'
            ], 400);
        }

        // Reset password
        $user->password = Hash::make($request->input('password'));
        $user->reset_otp_code = null;
        $user->reset_otp_expires_at = null;
        $user->save();

        return response()->json([
            'message' => 'Password Anda berhasil diperbarui. Silakan login kembali.'
        ], 200);
    }
}
