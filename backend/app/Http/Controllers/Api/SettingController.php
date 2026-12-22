<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CooperativeSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = CooperativeSetting::all()->pluck('value', 'key');

        return response()->json([
            'data' => $settings,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'                => 'sometimes|required|string|max:200',
            'address'             => 'sometimes|nullable|string|max:500',
            'phone'               => 'sometimes|nullable|string|max:50',
            'email'               => 'sometimes|nullable|email|max:200',
            'registration_number' => 'sometimes|nullable|string|max:100',
            'fiscal_year_start'   => 'sometimes|integer|min:1|max:12',
        ]);

        foreach ($validated as $key => $value) {
            CooperativeSetting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) $value],
            );
        }

        return response()->json([
            'data'    => CooperativeSetting::all()->pluck('value', 'key'),
            'message' => 'Pengaturan berhasil disimpan.',
        ]);
    }
}
