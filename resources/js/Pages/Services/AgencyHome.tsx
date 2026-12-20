import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Star } from 'lucide-react';
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import MarketingLayout from '@/Layouts/MarketingLayout';
import Catalog from '@/components/landing/Catalog';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import type { FeedbackItem, SharedPageProps, ParentCategoryGroup } from '@/types/smm';
import { formatDateTime } from '@/utils/format';

interface AgencyHomeProps {
    approvedFeedbacks?: FeedbackItem[];
    catalogTree: ParentCategoryGroup[];
}

export default function AgencyHome({ approvedFeedbacks = [], catalogTree }: AgencyHomeProps) {
    const { locale } = usePage<SharedPageProps>().props;
    const vi = locale === 'vi';
    const reduce = useReducedMotion();
    const services = vi
        ? [
              ['Dịch vụ SMM', 'Tra đơn giá, chọn số lượng và theo dõi từng đơn trong tài khoản.'],
              ['Hỗ trợ tài khoản', 'Tư vấn kháng nghị và bảo mật Facebook, Fanpage, Business Manager.'],
              [
                  'Website & quản trị',
                  'Thiết kế website bán hàng và trang quản trị đơn hàng theo quy trình của bạn.',
              ],
              [
                  'Bot & tự động hóa',
                  'Xây dựng bot Telegram để nhận yêu cầu, gửi thông báo và cập nhật trạng thái.',
              ],
          ]
        : [
              ['SMM services', 'Compare rates, choose a quantity and track each order in your account.'],
              [
                  'Account support',
                  'Get help with appeals and security for Facebook, Pages and Business Manager.',
              ],
              [
                  'Websites & admin tools',
                  'Build a storefront and order management tools around your workflow.',
              ],
              [
                  'Bots & automation',
                  'Use Telegram bots to collect requests, send alerts and share status updates.',
              ],
          ];
    const faq = vi
        ? [
              [
                  'Giá trong bảng được tính thế nào?',
                  'Đơn giá ghi / 1.000 áp dụng cho 1.000 đơn vị. Với gói cố định, giá hiển thị cho một gói. Trang đặt đơn tính tổng tiền theo số lượng bạn nhập.',
              ],
              [
                  'Tôi nạp tiền bằng cách nào?',
                  'Đăng nhập, chọn Nạp tiền và nhập số tiền. Quét mã VietQR rồi kiểm tra số tiền và nội dung chuyển khoản trước khi xác nhận trong ứng dụng ngân hàng.',
              ],
              [
                  'Tôi theo dõi đơn ở đâu?',
                  'Mở Đơn hàng trong menu tài khoản. Bạn có thể tìm theo mã đơn hoặc lọc theo trạng thái.',
              ],
              [
                  'Dịch vụ nào hỗ trợ bảo hành?',
                  'Chọn dịch vụ ở trang đặt đơn để xem thông tin bảo hành. Với đơn đủ điều kiện, bạn có thể yêu cầu bổ sung trong lịch sử đơn.',
              ],
          ]
        : [
              [
                  'How are rates calculated?',
                  'Rates marked / 1,000 apply to one thousand units. Fixed packages are priced per package. The order form shows the total for your quantity.',
              ],
              [
                  'How do I add funds?',
                  'Sign in, choose Deposit and enter the amount. Scan the VietQR code and check the amount and reference in your banking app.',
              ],
              [
                  'Where can I track orders?',
                  'Open Orders in your account menu to search by ID or filter by status.',
              ],
              [
                  'Which services include refills?',
                  'Check the service details on the order page. Eligible orders have a refill option in order history.',
              ],
          ];
    return (
        <MarketingLayout>
            <Head
                title={vi ? 'DLD Agency Media — Bảng giá dịch vụ SMM' : 'DLD Agency Media — SMM rates'}
            />
            <Catalog tree={catalogTree ?? []} vi={vi} />
            <section id="services" className="section grid gap-8 lg:grid-cols-3">
                <h2>{vi ? 'Dịch vụ của DLD' : 'Our services'}</h2>
                <ol className="divide-y divide-line lg:col-span-2">
                    {services.map(([name, detail], i) => (
                        <li key={name} className="flex gap-5 py-6 first:pt-0">
                            <span className="pt-1 text-sm tabular-nums text-muted">0{i + 1}</span>
                            <div>
                                <h3 className="text-xl font-semibold tracking-tight">{name}</h3>
                                <p className="mt-2 leading-7 text-muted">{detail}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
            <section id="work" className="section grid items-center gap-8 md:grid-cols-2">
                <div>
                    <h2>{vi ? 'Sản phẩm đã xây dựng' : 'Our work'}</h2>
                    <h3 className="mb-2 mt-8 text-xl font-semibold">DLD SMM Studio</h3>
                    <p className="max-w-md leading-7 text-muted">
                        {vi
                            ? 'Khách hàng tra dịch vụ, xem tổng tiền trước khi đặt, nạp qua VietQR và kiểm tra tiến độ đơn trong cùng tài khoản.'
                            : 'Customers browse services, preview costs, add funds via VietQR and track orders in one account.'}
                    </p>
                    <Link className="action mt-6" href="/order">
                        {vi ? 'Xem trang đặt đơn' : 'Explore the order page'} <ArrowUpRight size={16} />
                    </Link>
                </div>
                <LazyMotion features={domAnimation}>
                    <m.figure
                        initial={false}
                        whileInView={reduce ? undefined : { opacity: [0.8, 1] }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden rounded-xl border border-line bg-surface"
                    >
                        <a
                            href="/studio-order.webp"
                            className="block focus-visible:outline-offset-[-3px]"
                        >
                            <img
                                src="/studio-order.webp"
                                width={1280}
                                height={840}
                                loading="lazy"
                                decoding="async"
                                alt={
                                    vi
                                        ? 'Xem ảnh lớn bàn đặt đơn DLD với bộ lọc nền tảng và chi tiết giá'
                                        : 'Enlarge the DLD order screen with platform filters and pricing'
                                }
                            />
                        </a>
                    </m.figure>
                </LazyMotion>
            </section>
            <section id="feedback" className="section grid gap-8 md:grid-cols-2">
                <h2>{vi ? 'Đánh giá khách hàng' : 'Customer reviews'}</h2>
                <div className="space-y-6">
                    {approvedFeedbacks?.length ? (
                        approvedFeedbacks.slice(0, 4).map((f) => (
                            <figure className="border-l-2 border-accent pl-5" key={f.id}>
                                <div className="flex gap-1" role="img" aria-label={f.rating + '/5'}>
                                    {Array.from({ length: f.rating }, (_, i) => (
                                        <Star key={i} size={15} fill="currentColor" />
                                    ))}
                                </div>
                                <blockquote className="my-3">{f.comment}</blockquote>
                                <figcaption className="text-sm text-muted">
                                    {f.user_name} · {formatDateTime(f.created_at)}
                                </figcaption>
                            </figure>
                        ))
                    ) : (
                        <p className="text-muted">
                            {vi ? 'Chưa có đánh giá được công bố.' : 'No published reviews yet.'}
                        </p>
                    )}
                </div>
            </section>
            <section id="faq" className="section grid gap-6 lg:grid-cols-3">
                <h2>{vi ? 'Câu hỏi thường gặp' : 'FAQ'}</h2>
                <Accordion type="single" collapsible className="lg:col-span-2">
                    {faq.map(([title, body]) => (
                        <AccordionItem key={title} title={title}>
                            {body}
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>
            <aside className="section closing flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2>{vi?'Cần tư vấn dịch vụ?':'Need help choosing a service?'}</h2>
                    <p className="mt-3 text-sm">Mai Trung Luân · Founder, DLD Agency Media</p>
                </div>
                <a href="https://t.me/livediedld_bot" className="action">
                    {vi ? 'Mở bot Telegram' : 'Open Telegram bot'} <ArrowUpRight size={16} />
                </a>
            </aside>
        </MarketingLayout>
    );
}
