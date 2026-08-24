<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $today = Carbon::now();

        // Create Seed User
        $user = User::create([
            'name' => 'Ryan',
            'email' => 'ryan@example.com',
            'username' => 'ryan',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $transactions = [
            // Income
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(14)->format('Y-m-d'),
                'type' => 'income',
                'category' => 'Gaji',
                'amount' => 15000000.00,
                'description' => 'Gaji bulanan utama',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(10)->format('Y-m-d'),
                'type' => 'income',
                'category' => 'Sampingan',
                'amount' => 2500000.00,
                'description' => 'Freelance proyek web',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(5)->format('Y-m-d'),
                'type' => 'income',
                'category' => 'Investasi',
                'amount' => 850000.00,
                'description' => 'Dividen reksa dana',
            ],

            // Expenses
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(12)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Tagihan & Utilitas',
                'amount' => 450000.00,
                'description' => 'Bayar internet wifi rumah',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(12)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Tagihan & Utilitas',
                'amount' => 350000.00,
                'description' => 'Listrik PLN',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(9)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Makanan & Minuman',
                'amount' => 120000.00,
                'description' => 'Makan malam bersama keluarga',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(8)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Transportasi',
                'amount' => 150000.00,
                'description' => 'Isi bensin mobil',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(7)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Belanja',
                'amount' => 1250000.00,
                'description' => 'Belanja bulanan sembako',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(6)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Hiburan',
                'amount' => 220000.00,
                'description' => 'Tiket bioskop & popcorn',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(4)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Makanan & Minuman',
                'amount' => 85000.00,
                'description' => 'Beli kopi & camilan kerja',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(3)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Kesehatan',
                'amount' => 300000.00,
                'description' => 'Beli vitamin & check-up rutin',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(2)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Transportasi',
                'amount' => 50000.00,
                'description' => 'Top up saldo e-toll',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->subDays(1)->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Makanan & Minuman',
                'amount' => 65000.00,
                'description' => 'Makan siang GoFood',
            ],
            [
                'user_id' => $user->id,
                'date' => $today->copy()->format('Y-m-d'),
                'type' => 'expense',
                'category' => 'Belanja',
                'amount' => 450000.00,
                'description' => 'Beli baju baru diskon',
            ],
        ];

        foreach ($transactions as $tx) {
            Transaction::create($tx);
        }
    }
}
