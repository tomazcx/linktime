import type { PublicPage } from "@/lib/data/public-page";

export function ProfileHeader({ profile }: { profile: PublicPage["profile"] }) {
  const initials = profile.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      {profile.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- caminho estático ou URL externa definida pela professora
        <img
          src={profile.avatarUrl}
          alt=""
          width={96}
          height={96}
          className="size-24 rounded-full object-cover ring-2 ring-(--lt-accent)/40"
        />
      ) : (
        <div
          aria-hidden
          className="flex size-24 items-center justify-center rounded-full bg-(--lt-button-bg) font-(family-name:--lt-font-heading) text-3xl text-(--lt-button-fg)"
        >
          {initials}
        </div>
      )}
      <h1 className="font-(family-name:--lt-font-heading) text-3xl font-semibold leading-tight">
        {profile.displayName}
      </h1>
      {profile.bio && <p className="max-w-xs text-sm opacity-80">{profile.bio}</p>}
    </header>
  );
}
