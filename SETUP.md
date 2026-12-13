# Setting up Amanar

The website is plain HTML, CSS and JavaScript. The database, accounts and photo storage are in Supabase. Do steps 1 to 4 once.

## 1. Create the database

In [Supabase](https://supabase.com/dashboard/project/zxbsdjbbhatmakzbuavz/sql/new), open **SQL Editor > New query**.

1. Paste all of `supabase/schema.sql` and press **Run**.
2. In a new query, paste all of `supabase/seed.sql` and press **Run**. This adds seven cities and ten example experiences.

If one fails, nothing from that file is saved, so you can fix the problem and run it again.

## 2. Turn off email confirmation

Go to **Authentication > Sign In / Providers > Email**, switch **Confirm email** off and save. Leave the Email provider itself on.

Members can then use their account the moment they sign up, and the site never sends an email. Until you switch it off, nobody can finish signing up.

## 3. Make yourself an admin

Create an account on the site yourself first. Then run this in the SQL Editor with your own address:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR-EMAIL';
```

Reload the site and **Admin** appears in the menu. Nobody can become an admin through the website. To remove one, use `delete from public.admins where user_id = (select id from auth.users where email = 'THEIR-EMAIL');`

## 4. Before real people sign up

- **Examples.** Post real experiences, then press **Delete all examples** on the admin page.
- **Legal pages.** Read `privacy.html` and `terms.html` and have someone who knows Moroccan and EU rules check them.

## Helping members

The site sends no emails, so people who forget their password write to you. Make sure it is really them, because emails are not verified. Then run this, and ask them to choose a new password on their dashboard:

```sql
update auth.users
set encrypted_password = extensions.crypt('A-TEMPORARY-PASSWORD', extensions.gen_salt('bf'))
where email = 'THEIR-EMAIL';
```

To delete an account, go to **Authentication > Users** and delete the person there. Their profile, groups and chat messages go with it. Delete their photo separately in **Storage > avatars** (the folder is named after their user ID).

## Opening the site on your computer

It does not work by double-clicking the files. In this folder, run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. To publish, upload the folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).

## Where things are

| To change | Go to |
|---|---|
| Experiences, weekly pick, messages from the forms | Admin page on the site |
| Cities | Supabase > Table Editor > `cities` |
| Instagram, TikTok, WhatsApp links | `js/config.js` |
| Colours and fonts | Top of `css/site.css` |
| Who may see or do what | `supabase/schema.sql`, "Access rules" |
