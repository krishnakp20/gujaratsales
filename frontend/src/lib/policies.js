// Shop policies. Based on the old gujaratsales.com (/terms/...), updated to match
// how this shop works: cash on delivery or UPI, a flat delivery charge (free above an
// amount, both read from the backend settings), and orders confirmed by phone.
// The web addresses are kept the same so old links and search results still work.
//
// A section is [heading, ...parts]. A text part is a paragraph, an array part is a
// bullet list. [[Text|/link]] inside a text becomes a link.

// Ask the client to confirm these two before go-live.
export const RETURN_DAYS = 7;
export const EFFECTIVE = "6 Dec 2026";

import { SITE } from "@/lib/site";

const rs = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const PHONE = SITE.phone;
const EMAIL = SITE.email;
const contact = (what) => `If you have any questions about our ${what}, please call or WhatsApp us on ${PHONE}, or email ${EMAIL}.`;

export function getPolicies({ shipping_charge = 99, free_shipping_above = 999 } = {}) {
  const charge = Number(shipping_charge);
  const free = Number(free_shipping_above);
  const deliveryCharge = charge <= 0
    ? "Delivery is free on all orders."
    : free > 0
      ? `Delivery costs ${rs(charge)} per order, and is free on orders of ${rs(free)} or more.`
      : `Delivery costs ${rs(charge)} per order.`;

  return {
    shipping: {
      title: "Shipping Policy",
      intro: "Thank you for choosing Gujarat Sales. This Shipping Policy explains how and when we send your order.",
      sections: [
        ["Order Confirmation", "After you place an order, we call you on the mobile number you gave at checkout to confirm the order and the delivery address. If you pay by UPI, we send the order once we have checked your payment."],
        ["Processing Time", "Confirmed orders are packed and sent within 1-2 business days (excluding Sundays and public holidays). We send your order as quickly as possible so it reaches you on time."],
        ["Delivery Charges", `${deliveryCharge} The delivery charge is shown in your cart and at checkout before you place the order. All prices include GST.`],
        ["Delivery Partners and Tracking", "We send orders through trusted courier partners. Once your parcel is sent, we share the courier name and tracking number with you. Delivery time depends on your location."],
        ["Shipping Destinations", "We currently ship within India. If you are not sure we deliver to your pincode, please contact us before ordering."],
        ["Paying for Your Order", ["Pay by UPI: after you place the order, scan the QR on your order page (or use our UPI ID) to pay the order amount, then enter the 12-digit UTR number from your UPI app. We check every payment by hand and confirm it to you.", "Cash on delivery: pay in cash or by UPI when the parcel arrives. Please keep the order amount ready."]],
        ["Changes to Shipping Policy", "Gujarat Sales may update this Shipping Policy at any time. The latest version is always on this page."],
        ["Contact Information", contact("shipping policy")],
      ],
      closing: "By placing an order with Gujarat Sales, you agree to this Shipping Policy. Thank you for choosing Gujarat Sales—we appreciate your business!",
    },
    return: {
      title: "Return Policy",
      intro: "Thank you for shopping at Gujarat Sales. We hope you are delighted with your purchase. If you are not entirely satisfied, here is our return policy.",
      sections: [
        ["Returns", `You can ask to return an item within ${RETURN_DAYS} days of the date you received it.`],
        ["To be eligible for a return, your item must be", ["New and unused", "In the original sealed packaging", "With all labels attached"]],
        ["Items That Cannot Be Returned", "Industrial materials cannot be returned. See our [[Refund Policy|/terms/refund]] for details."],
        ["How to Return an Item", `Call or WhatsApp us on ${PHONE} with your order number (for example GS-000123). We will tell you where to send the item.`],
        ["Refunds", "Once we receive your item, we will inspect it and tell you whether your refund is approved. Refunds are made as described in our [[Refund Policy|/terms/refund]]."],
        ["Return Shipping", "You are responsible for the cost of sending the item back to us. Delivery charges paid on the original order are non-refundable."],
        ["Changes to Return Policy", "Gujarat Sales may update this Return Policy at any time. The latest version is always on this page."],
        ["Contact Information", contact("return policy")],
      ],
      closing: "By making a purchase at Gujarat Sales, you agree to this Return Policy. Thank you for choosing Gujarat Sales—we value your business!",
    },
    refund: {
      title: "Refund Policy",
      intro: "At Gujarat Sales, we want you to be completely satisfied with your purchase. If you are not, we offer a refund under the following conditions.",
      sections: [
        ["Eligibility for Refund", "To be eligible for a refund, the item must be returned in its original condition, unused, and in the same packaging as you received it. See our [[Return Policy|/terms/return]] for how to return an item."],
        ["Refund Process", "Once your returned item is received and inspected, we will tell you by phone, WhatsApp or email whether your refund is approved."],
        ["Refund Timeframe", "Approved refunds are paid within 5 working days."],
        ["How You Are Paid Back", ["Orders paid by UPI: we send the money back to the UPI ID or bank account you paid from.", "Cash on delivery orders: we pay you by UPI or bank transfer to an account you give us."]],
        ["Exclusions", "Certain items are non-refundable, including all industrial materials. Delivery charges are non-refundable."],
        ["Changes to Refund Policy", "Gujarat Sales may update this Refund Policy at any time. The latest version is always on this page."],
        ["Contact Information", contact("refund policy")],
      ],
      closing: "By making a purchase at Gujarat Sales, you agree to this Refund Policy. Thank you for choosing Gujarat Sales—we appreciate your business!",
    },
    terms: {
      title: "Terms and Conditions",
      intro: "Welcome to Gujarat Sales. By using our website, you agree to the following terms and conditions. Please read them carefully before using our services.",
      sections: [
        ["Use of Our Website", "The content of the pages of this website is for your general information and use only. It may change without notice."],
        ["Prices and Orders", "All prices are in Indian rupees and include GST. An order is confirmed only after we call you to confirm it, and for UPI orders only after we have checked your payment. UPI orders that stay unpaid may be cancelled. We may cancel an order if an item is out of stock or the order details cannot be confirmed; if you have already paid, we refund you in full."],
        ["Delivery, Returns and Refunds", "Delivery, returns and refunds follow our [[Shipping Policy|/terms/shipping]], [[Return Policy|/terms/return]] and [[Refund Policy|/terms/refund]]."],
        ["Privacy Policy", "Your use of our website is also governed by our [[Privacy Policy|/terms/privacy]], which explains how we collect, use and protect your personal information."],
        ["Intellectual Property", "All trademarks reproduced on this website which are not the property of, or licensed to, Gujarat Sales are acknowledged on the website."],
        ["Limitation of Liability", "Your use of any information or materials on this website is entirely at your own risk, for which we shall not be liable."],
        ["Changes to Terms and Conditions", "Gujarat Sales may update these Terms and Conditions at any time. The latest version is always on this page."],
        ["Contact Information", contact("terms and conditions")],
      ],
      closing: "By using the services of Gujarat Sales, you agree to the terms and conditions above. Thank you for choosing Gujarat Sales—we value your business!",
    },
    privacy: {
      title: "Privacy Policy",
      intro: "This Privacy Policy explains what personal information Gujarat Sales collects when you use this website, and how we use and protect it.",
      sections: [
        ["Information We Collect", "When you place an order, we collect:", ["Your name, mobile number and email address", "Your delivery address", "Your GST number, if you ask for a GST invoice", "Any note you write for us at checkout", "The items you ordered and the amount paid", "If you pay by UPI: the UTR (UPI reference number) and any payment screenshot you send us"]],
        ["How We Use It", ["To confirm, pack and deliver your order", "To check your UPI payment against our bank account", "To call or message you about your order", "To make GST invoices and keep the accounts the law requires", "To fill in your details faster next time you order on the same device"]],
        ["Who We Share It With", "We share your name, phone number and address only with the courier partner who delivers your order. UPI payments go straight from your UPI app to our bank account; we do not see your bank details. Payment screenshots are seen only by our staff. We do not sell your information to anyone."],
        ["Cookies", "We use one cookie to remember the items in your cart. Your checkout details are also saved in your own browser so you do not have to type them again. We do not use advertising cookies."],
        ["Keeping Your Information Safe", "Your information is stored on secure servers and only our staff can see it, to handle your orders."],
        ["Your Choices", `You can ask us to see, correct or delete your information at any time by calling ${PHONE} or emailing ${EMAIL}. We may need to keep order and invoice records for as long as the law requires.`],
        ["Changes to Privacy Policy", "Gujarat Sales may update this Privacy Policy at any time. The latest version is always on this page."],
      ],
      closing: "By using this website, you agree to this Privacy Policy. Thank you for trusting Gujarat Sales.",
    },
  };
}

export const POLICY_LINKS = [
  ["shipping", "Shipping Policy"],
  ["return", "Return Policy"],
  ["refund", "Refund Policy"],
  ["terms", "Terms and Conditions"],
  ["privacy", "Privacy Policy"],
];
