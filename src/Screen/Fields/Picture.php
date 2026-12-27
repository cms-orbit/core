<?php

declare(strict_types=1);

namespace CmsOrbit\Core\Screen\Fields;

use CmsOrbit\Core\Attachment\Models\Attachment;
use CmsOrbit\Core\Screen\Field;
use CmsOrbit\Core\Support\Facades\Orbit;
use CmsOrbit\Core\Support\Init;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Str;

/**
 * Class Picture.
 *
 * @method $this acceptedFiles(string $value = null)
 * @method $this name(string $value = null)
 * @method $this required(bool $value = true)
 * @method $this size($value = true)
 * @method $this src($value = true)
 * @method $this value($value = true)
 * @method $this help(string $value = null)
 * @method $this popover(string $value = null)
 * @method $this title(string $value = null)
 * @method $this maxFileSize($value = true)
 * @method $this storage($value = null)
 * @method $this groups($value = true)
 */
class Picture extends Field
{
    /**
     * @var string
     */
    protected $view = 'orbit::fields.picture';

    /**
     * Default attributes value.
     *
     * @var array
     */
    protected $attributes = [
        'value'         => null,
        'target'        => 'url',
        'url'           => null,
        'maxFileSize'   => null,
        'acceptedFiles' => 'image/*',
    ];

    /**
     * Attributes available for a particular tag.
     *
     * @var array
     */
    protected $inlineAttributes = [
        'form',
        'formaction',
        'formenctype',
        'formmethod',
        'formnovalidate',
        'formtarget',
        'name',
        'placeholder',
        'readonly',
        'required',
        'tabindex',
        'value',
        'target',
        'url',
        'groups',
        'path',
    ];

    /**
     * Picture constructor.
     */
    public function __construct()
    {
        // Set max file size
        $this->addBeforeRender(function () {
            $maxFileSize = $this->get('maxFileSize');

            $serverMaxFileSize = Init::maxFileUpload(Init::MB);

            if ($maxFileSize === null) {
                $this->set('maxFileSize', $serverMaxFileSize);

                return;
            }

            throw_if(
                $maxFileSize > $serverMaxFileSize,
                'Cannot set the desired maximum file size. This contradicts the settings specified in .ini');
        });
    }

    /**
     * The stored value will be in the form
     * of id attachment.
     */
    public function targetId(): static
    {
        $this->set('target', 'id');

        return $this->addBeforeRender(function () {
            $value = $this->get('value');

            if ((! is_string($value) && ! is_int($value)) || empty($value)) {
                return;
            }

            // Branding defaults are static assets even though uploads store IDs.
            if (is_string($value) && (preg_match('~^/(?![/\\\\])~', $value) || Str::isUrl($value, ['http', 'https']))) {
                $this->set('url', $value);

                return;
            }

            /** @var class-string<Attachment> $attach */
            $attach = Orbit::model(Attachment::class);

            // PostgreSQL rejects non-UUID bindings before a missing row can be returned.
            if (! Str::isUuid($value) && in_array(HasUuids::class, class_uses_recursive($attach), true)) {
                return;
            }

            $url = optional($attach::find($value))->url();

            $this->set('url', $url);
        });
    }

    /**
     * The saved value will be in the form
     * of a full address before the file.
     */
    public function targetUrl(): static
    {
        $this->set('target', 'url');

        return $this;
    }

    /**
     * The saved value will be in the form
     * of a relative address before the file.
     */
    public function targetRelativeUrl(): static
    {
        $this->set('target', 'relativeUrl');

        return $this;
    }

    /**
     * Set custom attachment upload path
     */
    public function path(string $path): static
    {
        return $this->set('path', $path);
    }
}
