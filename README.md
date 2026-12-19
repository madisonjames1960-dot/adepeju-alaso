# Adépẹ̀jú Aláṣọ

Shop website for Adépẹ̀jú Aláṣọ: a runway of looks, a shop of looks and fabrics, a bag, and ordering on WhatsApp.

## Run it

    npm install
    npm run dev

## Settings (Vercel > Project > Settings > Environment Variables)

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Her admin password, 10 characters or more. Set it yourself; never share it in chat. |
| `ADMIN_SESSION_SECRET` | A random string of 32+ characters that signs the login cookie. |
| `BLOB_READ_WRITE_TOKEN` | Added by Vercel when the Blob store is connected. Holds her photos and the catalogue. |
| `NEXT_PUBLIC_PAYSTACK_ENABLED`, `PAYSTACK_SECRET_KEY` | Leave unset. Card payment is built but switched off; orders go through WhatsApp. |

## Admin

`/admin` on the live site. She adds, edits, hides and reorders looks and fabrics, uploads photos and sets prices. Nothing changes on the shop until she presses Save changes. The last ten saves are kept in Blob storage under `catalog/`.

## Tests

    npx tsx tests/order.test.ts
