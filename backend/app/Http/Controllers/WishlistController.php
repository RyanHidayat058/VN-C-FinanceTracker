<?php

namespace App\Http\Controllers;

use App\Models\Wishlist;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    /**
     * Display a listing of the user's wishlist/notes.
     */
    public function index(Request $request)
    {
        $wishlists = Wishlist::where('user_id', $request->user()->id)
                             ->orderBy('is_completed', 'asc')
                             ->orderBy('created_at', 'desc')
                             ->get();

        return response()->json($wishlists);
    }

    /**
     * Store a newly created wishlist/note item.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $wishlist = Wishlist::create([
            'user_id' => $request->user()->id,
            'name' => $validated['name'],
            'price' => $validated['price'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_completed' => false,
        ]);

        return response()->json($wishlist, 201);
    }

    /**
     * Update the specified wishlist/note item.
     */
    public function update(Request $request, $id)
    {
        $wishlist = Wishlist::where('user_id', $request->user()->id)->findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'is_completed' => 'required|boolean',
        ]);

        $wishlist->update([
            'name' => $validated['name'],
            'price' => $validated['price'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_completed' => $validated['is_completed'],
        ]);

        return response()->json($wishlist);
    }

    /**
     * Remove the specified wishlist/note item.
     */
    public function destroy(Request $request, $id)
    {
        $wishlist = Wishlist::where('user_id', $request->user()->id)->findOrFail($id);
        $wishlist->delete();

        return response()->json(['message' => 'Catatan/Wishlist berhasil dihapus.']);
    }
}
