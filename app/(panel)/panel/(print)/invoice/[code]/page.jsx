import Link from "next/link";
import { notFound } from "next/navigation";
import LogoShape from "@/components/LogoShape";
import PrintActions from "@/components/panel/orders/PrintActions";
import { loadOrderViews } from "@/lib/panel/analytics/load-orders";
import { getOrderStatus } from "@/lib/panel/order-status";
import { getShippingMethod } from "@/lib/panel/shipping-methods";
import { site } from "@/lib/site";
import { fa, money, toEn } from "@/lib/format";
import "../../../../invoice.css";

export const metadata = { title: "فاکتور سفارش" };

export default async function InvoicePage({ params, searchParams }) {
  const code = toEn(decodeURIComponent((await params).code)).toUpperCase();
  const autoPrint = (await searchParams).print === "1";

  const { orders } = await loadOrderViews();
  const order = orders.find((entry) => entry.code.toUpperCase() === code);
  if (!order) notFound();

  const { customer, totals, lines } = order;
  const shipping = getShippingMethod(order.shippingMethod);

  return (
    <main className="inv-screen">
      <div className="inv-toolbar">
        <Link href="/panel" className="inv-btn" data-variant="ghost">
          بازگشت به پنل
        </Link>
        <PrintActions autoPrint={autoPrint} />
      </div>

      <article className="inv-sheet" aria-label={`فاکتور سفارش ${order.code}`}>
        <header className="inv-head">
          <div className="inv-brand">
            <LogoShape className="inv-logo" />
            <p>
              {site.name}
              <br />
              <bdi dir="ltr">{site.phone.display}</bdi>
            </p>
          </div>
          <div className="inv-title">
            <h1>فاکتور فروش</h1>
            <dl>
              <div>
                <dt>شماره‌ی سفارش</dt>
                <dd dir="ltr">{order.code}</dd>
              </div>
              <div>
                <dt>تاریخ</dt>
                <dd>
                  {order.dateLabel}، {order.timeLabel}
                </dd>
              </div>
              <div>
                <dt>وضعیت</dt>
                <dd>{getOrderStatus(order.status).label}</dd>
              </div>
            </dl>
          </div>
        </header>

        <section className="inv-parties">
          <div>
            <h2>خریدار</h2>
            <p>
              <strong>{customer.name}</strong>
              <br />
              موبایل: <bdi dir="ltr">{fa(customer.mobile)}</bdi>
              <br />
              {customer.province}، {customer.city}
              <br />
              {customer.address}
              <br />
              کدپستی: {fa(customer.postal)}
            </p>
          </div>
          <div>
            <h2>ارسال</h2>
            <p>
              روش: {shipping.label}
              {order.trackingCode && (
                <>
                  <br />
                  کد رهگیری: <bdi dir="ltr">{order.trackingCode}</bdi>
                </>
              )}
              {customer.note && (
                <>
                  <br />
                  توضیح مشتری: {customer.note}
                </>
              )}
            </p>
          </div>
        </section>

        <div className="inv-table-wrap">
          <table className="inv-table">
            <thead>
              <tr>
                <th>ردیف</th>
                <th>کالا</th>
                <th>تعداد</th>
                <th>قیمت واحد (تومان)</th>
                <th>مبلغ (تومان)</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={`${line.slug}-${line.size}-${line.colorName}-${index}`}>
                  <td>{fa(index + 1)}</td>
                  <td>
                    <strong>{line.productName}</strong>
                    <small>
                      سایز {fa(line.size)} · {line.colorName}
                      {line.isBundle ? " · قیمت ست" : ""}
                    </small>
                  </td>
                  <td>{fa(line.quantity)}</td>
                  <td>{money(line.unitPrice)}</td>
                  <td>{money(line.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="inv-totals">
          <div>
            <dt>جمع اقلام</dt>
            <dd>{money(totals.subtotal)} تومان</dd>
          </div>
          {totals.discount > 0 && (
            <div>
              <dt>تخفیف {order.couponCode && <bdi dir="ltr">({order.couponCode})</bdi>}</dt>
              <dd>− {money(totals.discount)} تومان</dd>
            </div>
          )}
          <div>
            <dt>هزینه‌ی ارسال</dt>
            <dd>{totals.shipping === 0 ? "رایگان" : `${money(totals.shipping)} تومان`}</dd>
          </div>
          <div className="inv-grand">
            <dt>مبلغ نهایی</dt>
            <dd>{money(totals.total)} تومان</dd>
          </div>
        </dl>

        <footer className="inv-foot">از خرید شما سپاسگزاریم. برای تعویض سایز، فاکتور را همراه داشته باشید.</footer>
      </article>
    </main>
  );
}
