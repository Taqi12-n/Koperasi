<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use App\Repositories\TransactionRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TransactionController extends Controller
{
    public function __construct(private readonly TransactionRepository $repo) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search'    => 'nullable|string|max:100',
            'date_from' => 'nullable|date_format:Y-m-d',
            'date_to'   => 'nullable|date_format:Y-m-d',
            'per_page'  => 'integer|min:1|max:100',
        ]);

        $transactions = $this->repo->paginate(
            filters: $request->only(['search', 'type', 'member_id', 'date_from', 'date_to']),
            perPage: (int) $request->query('per_page', 20),
        );

        return TransactionResource::collection($transactions);
    }

    public function store(StoreTransactionRequest $request): JsonResponse
    {
        $transaction = $this->repo->create($request->validated());

        return response()->json([
            'data'    => new TransactionResource($transaction),
            'message' => 'Transaksi berhasil disimpan.',
        ], 201);
    }

    public function destroy(Transaction $transaction): JsonResponse
    {
        $this->repo->delete($transaction);

        return response()->json([
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }
}
