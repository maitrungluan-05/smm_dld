<?php

namespace App\Http\Middleware;

use App\Models\Announcement;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $locale = $request->session()->get('locale', 'vi');
        if (!in_array($locale, ['vi', 'en'], true)) {
            $locale = 'vi';
        }

        $announcement = Announcement::currentlyVisible()->latest('id')->first();

        return array_merge(parent::share($request), [
            'locale' => $locale,
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'balance_vnd' => (float) $user->balance_vnd,
                    'is_admin' => (bool) $user->is_admin,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'vietqrConfig' => [
                'bank_id' => config('smm.vietqr.bank_id'),
                'account_no' => config('smm.vietqr.account_no'),
                'account_name' => config('smm.vietqr.account_name'),
                'template' => config('smm.vietqr.template', 'compact2'),
                'configured' => filled(config('smm.vietqr.bank_id')) && filled(config('smm.vietqr.account_no')),
            ],
            'activeAnnouncement' => $announcement ? [
                'id' => $announcement->id,
                'title_vi' => $announcement->title_vi,
                'title_en' => $announcement->title_en ?: $announcement->title_vi,
                'content_vi' => $announcement->content_vi,
                'content_en' => $announcement->content_en ?: $announcement->content_vi,
                'image_url' => $announcement->image_url,
                'button_text' => $announcement->button_text,
                'button_url' => $announcement->button_url,
                'show_once_per_session' => (bool) $announcement->show_once_per_session,
            ] : null,
        ]);
    }
}
