<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class GameRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    // Multipart forms send every value as text; store min/max as numbers so the JSON stays clean.
    protected function prepareForValidation(): void
    {
        if (is_array($this->account_fields)) {
            $this->merge(['account_fields' => array_map(
                fn ($f) => is_array($f) ? array_merge($f, array_map(
                    fn ($v) => is_numeric($v) ? (int) $v : $v,
                    array_intersect_key($f, ['min' => 0, 'max' => 0]),
                )) : $f,
                $this->account_fields,
            )]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'genre' => ['required', 'string', 'max:50'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'banner' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'currency_name' => ['required', 'string', 'max:50'],
            'account_instructions'   => ['nullable', 'string', 'max:500'],
            'account_fields'         => ['required', 'array', 'min:1'],
            'account_fields.*.key'   => ['required', 'alpha_dash', 'max:30', 'distinct'],
            'account_fields.*.label' => ['required', 'string', 'max:50'],
            'account_fields.*.type'  => ['required', 'in:numeric,text'],
            'account_fields.*.min'   => ['required', 'integer', 'min:1'],
            'account_fields.*.max'   => ['required', 'integer', 'gte:account_fields.*.min'],
            'account_fields.*.placeholder' => ['nullable', 'string', 'max:50'],
            'is_active'              => ['boolean'],
            'sort_order'             => ['integer', 'min:0'],   
        ];
    }
}
