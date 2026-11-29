<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'image_url' => $this->image_path ? asset('storage/'.$this->image_path) : null,
            'item_amount' => $this->item_amount,
            'price' => $this->price,
            'original_price' => $this->original_price,
            'stock' => $this->stock,
            'game' => $this->whenLoaded('game', fn () => [
                'name' => $this->game->name,
                'slug' => $this->game->slug,
                'currency_name' => $this->game->currency_name,
                'image_url' => $this->game->image_url,
            ]),
        ];
    }
}
