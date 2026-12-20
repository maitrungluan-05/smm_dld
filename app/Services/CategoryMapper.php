<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Support\Str;

class CategoryMapper
{
    /**
     * Ordered parent platform definitions. More specific matches come first.
     *
     * @return array<int, array{slug: string, name_vi: string, name_en: string, sort_order: int, keywords: array<int, string>}>
     */
    public static function parentDefinitions(): array
    {
        return [
            [
                'slug' => 'discord',
                'name_vi' => 'Discord',
                'name_en' => 'Discord',
                'sort_order' => 60,
                'keywords' => ['discord'],
            ],
            [
                'slug' => 'tiktok',
                'name_vi' => 'TikTok',
                'name_en' => 'TikTok',
                'sort_order' => 20,
                'keywords' => ['tiktok', 'tik tok', 'douyin'],
            ],
            [
                'slug' => 'facebook',
                'name_vi' => 'Facebook',
                'name_en' => 'Facebook',
                'sort_order' => 10,
                'keywords' => ['facebook', 'fb ', 'fb-', 'fanpage', 'reels facebook'],
            ],
            [
                'slug' => 'instagram',
                'name_vi' => 'Instagram',
                'name_en' => 'Instagram',
                'sort_order' => 30,
                'keywords' => ['instagram', 'ig ', 'ig-', 'igtv'],
            ],
            [
                'slug' => 'youtube',
                'name_vi' => 'YouTube',
                'name_en' => 'YouTube',
                'sort_order' => 40,
                'keywords' => ['youtube', 'yt ', 'yt-', 'shorts'],
            ],
            [
                'slug' => 'telegram',
                'name_vi' => 'Telegram',
                'name_en' => 'Telegram',
                'sort_order' => 50,
                'keywords' => ['telegram', 'tg '],
            ],
            [
                'slug' => 'threads',
                'name_vi' => 'Threads',
                'name_en' => 'Threads',
                'sort_order' => 70,
                'keywords' => ['threads'],
            ],
            [
                'slug' => 'twitter-x',
                'name_vi' => 'Twitter / X',
                'name_en' => 'Twitter / X',
                'sort_order' => 80,
                'keywords' => ['twitter', 'x.com', 'tweet', 'retweet', 'x followers', 'x likes', 'x views'],
            ],
            [
                'slug' => 'shopee',
                'name_vi' => 'Shopee',
                'name_en' => 'Shopee',
                'sort_order' => 90,
                'keywords' => ['shopee'],
            ],
            [
                'slug' => 'spotify',
                'name_vi' => 'Spotify',
                'name_en' => 'Spotify',
                'sort_order' => 100,
                'keywords' => ['spotify'],
            ],
            [
                'slug' => 'twitch-kick',
                'name_vi' => 'Twitch & Kick',
                'name_en' => 'Twitch & Kick',
                'sort_order' => 110,
                'keywords' => ['twitch', 'kick.com', 'kick live', 'kick followers', 'rumble'],
            ],
            [
                'slug' => 'linkedin',
                'name_vi' => 'LinkedIn',
                'name_en' => 'LinkedIn',
                'sort_order' => 120,
                'keywords' => ['linkedin'],
            ],
            [
                'slug' => 'whatsapp',
                'name_vi' => 'WhatsApp',
                'name_en' => 'WhatsApp',
                'sort_order' => 130,
                'keywords' => ['whatsapp'],
            ],
            [
                'slug' => 'web-traffic-other',
                'name_vi' => 'Traffic & Khác',
                'name_en' => 'Traffic & Other',
                'sort_order' => 140,
                'keywords' => ['traffic', 'reddit', 'pinterest', 'snapchat', 'clubhouse', 'quora', 'soundcloud'],
            ],
        ];
    }

    /**
     * Detect the best Parent Category metadata from provider category and raw service name.
     *
     * @return array{slug: string, name_vi: string, name_en: string, sort_order: int}
     */
    public static function detectParentMeta(string $category, string $rawName = ''): array
    {
        $catText = ' ' . mb_strtolower($category) . ' ';
        $fullText = ' ' . mb_strtolower($category . ' ' . $rawName) . ' ';

        // Check category string first to avoid noisy words inside raw_name misleading platform detection.
        foreach (self::parentDefinitions() as $def) {
            foreach ($def['keywords'] as $kw) {
                if (str_contains($catText, $kw)) {
                    return $def;
                }
            }
        }

        foreach (self::parentDefinitions() as $def) {
            foreach ($def['keywords'] as $kw) {
                if (str_contains($fullText, $kw)) {
                    return $def;
                }
            }
        }

        return [
            'slug' => 'web-traffic-other',
            'name_vi' => 'Traffic & Khác',
            'name_en' => 'Traffic & Other',
            'sort_order' => 140,
        ];
    }

    /**
     * Infer a normalized Sub-Category pair (name_vi, name_en) under a given parent.
     *
     * @return array{slug_suffix: string, name_vi: string, name_en: string, sort_order: int}
     */
    public static function detectSubMeta(string $category, string $rawName = ''): array
    {
        $text = mb_strtolower($category . ' ' . $rawName);

        if (str_contains($text, 'member') || str_contains($text, 'group') || str_contains($text, 'channel')) {
            return ['slug_suffix' => 'members-group', 'name_vi' => 'Thành viên / Nhóm / Kênh', 'name_en' => 'Members & Channels', 'sort_order' => 15];
        }
        if (str_contains($text, 'follow') || str_contains($text, 'subscrib') || str_contains($text, 'sub ')) {
            return ['slug_suffix' => 'follow-sub', 'name_vi' => 'Tăng Follow / Sub', 'name_en' => 'Followers & Subscribers', 'sort_order' => 10];
        }
        if (str_contains($text, 'like') || str_contains($text, 'react') || str_contains($text, 'tim') || str_contains($text, 'heart')) {
            return ['slug_suffix' => 'like-reaction', 'name_vi' => 'Tăng Like / Cảm xúc', 'name_en' => 'Likes & Reactions', 'sort_order' => 20];
        }
        if (str_contains($text, 'view') || str_contains($text, 'watch') || str_contains($text, 'live') || str_contains($text, 'stream') || str_contains($text, 'reel') || str_contains($text, 'play')) {
            return ['slug_suffix' => 'views-live', 'name_vi' => 'Tăng View / Livestream', 'name_en' => 'Views & Livestream', 'sort_order' => 30];
        }
        if (str_contains($text, 'comment') || str_contains($text, 'share') || str_contains($text, 'retweet') || str_contains($text, 'save') || str_contains($text, 'poll') || str_contains($text, 'vote')) {
            return ['slug_suffix' => 'engage', 'name_vi' => 'Bình luận / Chia sẻ / Tương tác', 'name_en' => 'Comments, Shares & Votes', 'sort_order' => 40];
        }
        if (str_contains($text, 'traffic') || str_contains($text, 'visit')) {
            return ['slug_suffix' => 'traffic', 'name_vi' => 'Lưu lượng truy cập Website', 'name_en' => 'Website Traffic', 'sort_order' => 50];
        }

        return ['slug_suffix' => 'general', 'name_vi' => 'Gói dịch vụ tổng hợp', 'name_en' => 'General Services', 'sort_order' => 90];
    }

    /**
     * Resolve or create the 2-level (Parent -> Sub) Category record for an API service.
     *
     * @return array{parent: Category, sub: Category}
     */
    public function resolveForService(string $providerCategory, string $rawName = ''): array
    {
        $parentMeta = self::detectParentMeta($providerCategory, $rawName);
        $subMeta = self::detectSubMeta($providerCategory, $rawName);

        $parent = Category::query()->firstOrCreate(
            ['slug' => $parentMeta['slug']],
            [
                'parent_id' => null,
                'name_vi' => $parentMeta['name_vi'],
                'name_en' => $parentMeta['name_en'],
                'sort_order' => $parentMeta['sort_order'],
                'is_active' => true,
            ]
        );

        $subSlug = Str::slug($parentMeta['slug'] . '-' . $subMeta['slug_suffix']);

        $sub = Category::query()->firstOrCreate(
            ['slug' => $subSlug],
            [
                'parent_id' => $parent->id,
                'name_vi' => $subMeta['name_vi'],
                'name_en' => $subMeta['name_en'],
                'sort_order' => $subMeta['sort_order'],
                'is_active' => true,
            ]
        );

        return ['parent' => $parent, 'sub' => $sub];
    }

    /**
     * Seed default 2-level categories including Facebook Manual Support.
     */
    public function seedDefaults(): void
    {
        foreach (self::parentDefinitions() as $def) {
            Category::query()->firstOrCreate(
                ['slug' => $def['slug']],
                [
                    'parent_id' => null,
                    'name_vi' => $def['name_vi'],
                    'name_en' => $def['name_en'],
                    'sort_order' => $def['sort_order'],
                    'is_active' => true,
                ]
            );
        }

        $fbManualParent = Category::query()->firstOrCreate(
            ['slug' => 'facebook-manual'],
            [
                'parent_id' => null,
                'name_vi' => 'Dịch vụ Facebook (Thủ công)',
                'name_en' => 'Facebook Manual Support',
                'sort_order' => 15,
                'is_active' => true,
            ]
        );

        Category::query()->firstOrCreate(
            ['slug' => 'facebook-manual-unlock'],
            [
                'parent_id' => $fbManualParent->id,
                'name_vi' => 'Mở khóa / Kháng nghị Facebook',
                'name_en' => 'Facebook Account Recovery & Appeals',
                'sort_order' => 10,
                'is_active' => true,
            ]
        );

        Category::query()->firstOrCreate(
            ['slug' => 'facebook-manual-security'],
            [
                'parent_id' => $fbManualParent->id,
                'name_vi' => 'Bảo mật & Hỗ trợ Fanpage / BM',
                'name_en' => 'Account Security & BM Support',
                'sort_order' => 20,
                'is_active' => true,
            ]
        );
    }
}

