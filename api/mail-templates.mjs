const portfolio = 'https://yashjain.urbackend.in/';
const ownerAddress = 'yshjain19@gmail.com';
const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
});
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value).replace(/[&<>"']/g, c => entities[c]);
const labelStyle = 'color:#b8b8c1;font-size:11px;line-height:17px;letter-spacing:1.6px;font-weight:700;text-transform:uppercase';
const wrap = 'overflow-wrap:anywhere;word-break:break-word;word-wrap:break-word';

function details(fields) {
  return fields.map(([label, value]) => `
    <tr><td style="padding:13px 18px;border-top:1px solid #37373c">
      <div style="${labelStyle}">${label}</div>
      <div dir="auto" style="color:#f3f3f6;font-size:15px;line-height:24px;padding-top:3px;${wrap}">${escape(value).replace(/\r\n?|\n/g, '<br>')}</div>
    </td></tr>`).join('');
}

function layout({ title, preheader, intro, fields, action, href, secondary, secondaryUrl, note }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090a;color:#fafafa">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#09090a">
    <tr><td align="center" style="padding:28px 12px;font-family:Arial,Helvetica,sans-serif">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#161618" style="max-width:560px;table-layout:fixed;border:1px solid #37373c;border-radius:22px;background-image:linear-gradient(145deg,#242427,#161618 42%)">
        <tr><td style="padding:24px 6%;border-bottom:1px solid #37373c">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td width="42" height="42" align="center" bgcolor="#e4e4e8" style="color:#101011;border-radius:12px;font-size:20px;font-weight:800;letter-spacing:-1px;background-image:linear-gradient(135deg,#ffffff,#bcbcc3)">YJ</td>
            <td style="padding-left:12px;color:#fafafa;font-size:19px;font-weight:700;letter-spacing:-.6px">Yash Jain</td>
            <td align="right" style="${labelStyle}">Portfolio</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:28px 6% 24px">
          <h1 style="font-size:30px;line-height:36px;letter-spacing:-1.1px;margin:0 0 12px;color:#fafafa">${title}</h1>
          <p style="margin:0 0 24px;font-size:16px;line-height:25px;color:#c9c9d1">${intro}</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#101012" style="table-layout:fixed;border:1px solid #37373c;border-top:0;border-radius:14px">
            ${details(fields)}
          </table>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px">
            <tr><td align="center" bgcolor="#e4e4e8" style="border-radius:12px;background-image:linear-gradient(135deg,#ffffff,#d9d9df 72%,#bdbdc3);mso-padding-alt:14px 20px">
              <a href="${escape(href)}" style="display:inline-block;padding:14px 20px;color:#111113;text-decoration:none;font-size:15px;font-weight:700">${action} &nbsp;&#8599;</a>
            </td></tr>
          </table>
          <p style="font-size:14px;line-height:22px;margin:16px 0 0;${wrap}">
            <a href="${escape(secondaryUrl)}" style="color:#d7d7df;text-decoration:underline">${secondary}</a>
          </p>
        </td></tr>
        <tr><td style="padding:18px 6%;border-top:1px solid #37373c;color:#ababba;font-size:12px;line-height:19px">${note}</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function buildMail(item, kind) {
  if (kind !== 'owner' && kind !== 'visitor') throw new TypeError('Unknown email kind');
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(item.id)) {
    throw new TypeError('Expected an enquiry UUID');
  }
  const ref = 'YJ-' + item.id.slice(0, 8).toUpperCase();
  const received = dateFormat.format(new Date(item.created_at)) + ' IST';
  // A client controls the form fields. Only receipt metadata goes into the visitor email.
  const content = kind === 'owner' ? {
    subject: `New portfolio enquiry · ${ref}`,
    title: 'New portfolio enquiry',
    preheader: `A new message is in your private inbox. Reference ${ref}.`,
    intro: 'Hi Yash, someone reached out through your portfolio. Here’s what they sent.',
    fields: [
      ['Name', item.name], ['Email', item.email], ['Topic', item.topic],
      ['Subject', item.subject], ['Message', item.message],
      ['Received', received], ['Enquiry ID', item.id],
    ],
    action: 'Reply by email',
    href: `mailto:${encodeURIComponent(item.email).replace('%40', '@')}?subject=Re%3A%20${encodeURIComponent(item.subject.toWellFormed())}`,
    secondary: 'Open private inbox',
    secondaryUrl: portfolio + 'admin/',
    note: 'The visitor supplied these details. Check the email address before sharing private information.',
  } : {
    subject: `I received your message · Yash Jain · ${ref}`,
    title: 'Thanks for reaching out.',
    preheader: `Your message reached me. Keep ${ref} for any follow-up.`,
    intro: 'I’ve received your message and will get back to you by email. If you’d like to add anything, include the reference below so I can find your enquiry.',
    fields: [['Reference', ref], ['Received', received]],
    action: 'Visit my portfolio',
    href: portfolio,
    secondary: ownerAddress,
    secondaryUrl: `mailto:${ownerAddress}?subject=${ref}`,
    note: 'This receipt was sent automatically after a message was submitted on my portfolio. If you didn’t send it, you can ignore this email.',
  };
  const text = [
    content.title, content.intro,
    ...content.fields.map(([label, value]) => label + '\n' + value),
    content.action + '\n' + content.href,
    content.secondary + '\n' + content.secondaryUrl,
    content.note,
  ].join('\n\n');
  return { subject: content.subject, html: layout(content), text };
}
