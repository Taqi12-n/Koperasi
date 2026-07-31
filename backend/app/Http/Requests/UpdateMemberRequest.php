<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'      => ['sometimes', 'string', 'min:2', 'max:150'],
            'phone'     => ['sometimes', 'nullable', 'string', 'max:30'],
            'address'   => ['sometimes', 'nullable', 'string', 'max:500'],
            'join_date' => ['sometimes', 'date', 'date_format:Y-m-d'],
            'status'    => ['sometimes', 'in:active,inactive'],
            'notes'     => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.min'       => 'Nama minimal 2 karakter.',
            'join_date.date' => 'Format tanggal tidak valid.',
            'status.in'      => 'Status harus aktif atau tidak aktif.',
        ];
    }
}
