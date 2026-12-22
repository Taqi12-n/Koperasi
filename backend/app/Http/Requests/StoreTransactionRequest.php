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
        return [
            'date'             => ['required', 'date', 'date_format:Y-m-d', 'before_or_equal:'.now(config('app.timezone'))->toDateString()],
            'transaction_type' => ['required', Rule::in(Transaction::ALL_TYPES)],
            'member_id'        => [
                Rule::requiredIf(fn () => !in_array($this->transaction_type, Transaction::MEMBERLESS_TYPES)),
                'nullable',
                Rule::exists('members', 'id')->whereNull('deleted_at'),
            ],
            'amount'           => ['required', 'integer', 'min:1', 'max:999999999999'],
            'description'      => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.required'             => 'Tanggal transaksi wajib diisi.',
            'date.before_or_equal'      => 'Tanggal transaksi tidak boleh di masa depan.',
            'transaction_type.required' => 'Jenis transaksi wajib dipilih.',
            'transaction_type.in'       => 'Jenis transaksi tidak valid.',
            'member_id.required'        => 'Anggota wajib dipilih untuk jenis transaksi ini.',
            'member_id.exists'          => 'Anggota tidak ditemukan.',
            'amount.required'           => 'Jumlah transaksi wajib diisi.',
            'amount.min'                => 'Jumlah harus lebih dari 0.',
        ];
    }
}
