<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'      => ['required', 'string', 'min:2', 'max:150'],
            'phone'     => ['nullable', 'string', 'max:30'],
            'address'   => ['nullable', 'string', 'max:500'],
            'join_date' => ['required', 'date', 'date_format:Y-m-d'],
            'status'    => ['required', 'in:active,inactive'],
            'notes'     => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'      => 'Nama anggota wajib diisi.',
            'name.min'           => 'Nama minimal 2 karakter.',
            'join_date.required' => 'Tanggal bergabung wajib diisi.',
            'join_date.date'     => 'Format tanggal tidak valid.',
            'status.in'          => 'Status harus aktif atau tidak aktif.',
        ];
    }
}
