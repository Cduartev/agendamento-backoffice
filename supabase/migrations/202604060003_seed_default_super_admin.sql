-- ============================================================================
-- Bootstrap de SUPER_ADMIN para teste
-- ATENCAO:
-- 1. Troque o e-mail, nome e senha antes de rodar em qualquer ambiente real.
-- 2. Esta migration grava a senha em texto no historico do arquivo.
-- 3. Use apenas para bootstrap inicial e remova/rotacione a senha em seguida.
-- ============================================================================

do $$
declare
  v_email text := 'admin@agendamento.local';
  v_password text := 'Admin123456!';
  v_name text := 'Super Admin Teste';
  v_user_id uuid;
begin
  select u.id
    into v_user_id
  from auth.users u
  where lower(u.email) = lower(v_email)
  limit 1;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      invited_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      created_at,
      updated_at
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      crypt(v_password, gen_salt('bf')),
      timezone('utc', now()),
      null,
      '',
      '',
      '',
      '',
      jsonb_build_object(
        'provider', 'email',
        'providers', array['email']
      ),
      jsonb_build_object(
        'name', v_name
      ),
      false,
      timezone('utc', now()),
      timezone('utc', now())
    );

    if not exists (
      select 1
      from auth.identities i
      where i.user_id = v_user_id
        and i.provider = 'email'
    ) then
      insert into auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      )
      values (
        v_user_id,
        v_user_id,
        jsonb_build_object(
          'sub', v_user_id::text,
          'email', v_email,
          'email_verified', true
        ),
        'email',
        v_user_id::text,
        timezone('utc', now()),
        timezone('utc', now()),
        timezone('utc', now())
      );
    end if;
  end if;

  insert into public.admin_profiles (
    id,
    name,
    email,
    role,
    is_active,
    last_login_at
  )
  values (
    v_user_id,
    v_name,
    v_email,
    'SUPER_ADMIN',
    true,
    null
  )
  on conflict (id) do update
    set name = excluded.name,
        email = excluded.email,
        role = 'SUPER_ADMIN',
        is_active = true,
        updated_at = timezone('utc', now());
end $$;
