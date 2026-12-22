<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMemberRequest;
use App\Http\Requests\UpdateMemberRequest;
use App\Http\Resources\MemberResource;
use App\Http\Resources\MemberDetailResource;
use App\Models\Member;
use App\Repositories\MemberRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MemberController extends Controller
{
    public function __construct(private readonly MemberRepository $repo) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search'   => 'nullable|string|max:100',
            'per_page' => 'integer|min:1|max:100',
        ]);

        $members = $this->repo->paginate(
            filters: $request->only(['search', 'status']),
            perPage: (int) $request->query('per_page', 20),
        );

        return MemberResource::collection($members);
    }

    /** Daftar ringkas seluruh anggota untuk pilihan di form dan filter. */
    public function options(): JsonResponse
    {
        return response()->json([
            'data' => Member::orderBy('member_number')->get(['id', 'member_number', 'name', 'status']),
        ]);
    }

    public function store(StoreMemberRequest $request): JsonResponse
    {
        $member = $this->repo->create($request->validated());

        return response()->json([
            'data'    => new MemberResource($member),
            'message' => 'Anggota berhasil ditambahkan.',
        ], 201);
    }

    public function show(Member $member): JsonResponse
    {
        $member->load(['transactions' => fn ($q) => $q->with('member:id,name,member_number')->orderByDesc('date')->orderByDesc('id')]);

        return response()->json([
            'data' => new MemberDetailResource($member),
        ]);
    }

    public function update(UpdateMemberRequest $request, Member $member): JsonResponse
    {
        $member = $this->repo->update($member, $request->validated());

        return response()->json([
            'data'    => new MemberResource($member),
            'message' => 'Data anggota berhasil diperbarui.',
        ]);
    }

    public function destroy(Member $member): JsonResponse
    {
        $this->repo->delete($member);

        return response()->json([
            'message' => 'Anggota berhasil dihapus.',
        ]);
    }
}
