export function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export interface EmailLayout {
  intro: string
  body?: string
  action: string
  link: string
  footer: string
}

export function renderEmail({ intro, body = '', action, link, footer }: EmailLayout) {
  return `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#f4efe6;font-family:Montserrat,Arial,sans-serif;color:#1c1a17">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;padding:32px">
<tr><td style="font-size:20px;font-weight:700;padding-bottom:16px">HágaleCRM</td></tr>
<tr><td style="font-size:16px;line-height:1.5;padding-bottom:16px">${escapeHtml(intro)}</td></tr>
${body ? `<tr><td style="padding-bottom:24px">${body}</td></tr>` : ''}
<tr><td style="padding-bottom:24px"><a href="${link}" style="display:inline-block;background:#e0782f;color:#1c1a17;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:10px">${escapeHtml(action)}</a></td></tr>
<tr><td style="font-size:13px;line-height:1.5;color:#5c574f">${escapeHtml(footer)}</td></tr>
</table></body></html>`
}
