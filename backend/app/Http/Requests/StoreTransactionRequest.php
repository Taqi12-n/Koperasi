<?php

namespace App\Http\Requests;

use App\Models\Transaction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $cashTypes = ['cash_in', 'cash_out'];

        return [
            'date'             => ['required', 'date', 'date_format:Y-m-d'],
            'transaction_type' => ['required', Rule::in(Transaction::ALL_TYPES)],
            'member_id'        => [
                Rule::requiredIf(fn () => !in_array($this->transaction_type, $cashTypes)),
                'nullable',
                'exists:members,id',
            ],
            'amount'           => ['required', 'integer', 'min:1', 'max:999999999999'],
            'description'      => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.required'             => 'Tanggal transaksi wajib diisi.',
            'transaction_type.required' => 'Jenis transaksi wajib dipilih.',
            'transaction_type.in'       => 'Jenis transaksi tidak valid.',
            'member_id.required'        => 'Anggota wajib dipilih untuk jenis transaksi ini.',
            'member_id.exists'          => 'Anggota tidak ditemukan.',
            'amount.required'           => 'Jumlah transaksi wajib diisi.',
            'amount.min'                => 'Jumlah harus lebih dari 0.',
        ];
    }
}
