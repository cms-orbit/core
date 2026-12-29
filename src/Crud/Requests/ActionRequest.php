<?php

declare(strict_types=1);

namespace CmsOrbit\Core\Crud\Requests;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Collection;

class ActionRequest extends EntityRequest
{
    public function rules(): array
    {
        return [
            '_action' => 'required',
            '_models' => ['sometimes', 'array'],
        ];
    }

    public function withValidator($validator): void
    {
        // Action requests operate on the raw payload (selected model ids).
    }

    /**
     * The set of models the action should run against when called without an input key.
     *
     * @param class-string<Model>|\Closure|null $modelClass
     */
    public function models(mixed $key = null, mixed $modelClass = null, ?\Closure $callback = null): Collection
    {
        if ($key !== null && method_exists(FormRequest::class, 'models')) {
            return parent::models($key, $modelClass, $callback);
        }

        $models = collect();

        if ($this->has('_models')) {
            $models = $this->getModelQuery()->findMany($this->input('_models'));
        }

        $current = $this->findModel();

        if ($current !== null) {
            $models->push($current);
        }

        return $models;
    }
}
