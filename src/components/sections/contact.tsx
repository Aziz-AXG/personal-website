import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand-icons";
import { LiveClock } from "@/components/hud/live-clock";
import { CopyButton } from "./copy-button";

type ContactProfile = {
  email: string;
  handle: string;
  github: string;
  phone: string;
  whatsapp: string;
  whatsappLink: string;
  location: string;
  availability: string;
  socials: { label: string; url: string }[];
};

export function Contact({ profile }: { profile: ContactProfile }) {
  const linkedin = profile.socials.find(
    (social) => social.label === "LinkedIn",
  );

  const channels = [
    {
      id: "github",
      label: "GitHub",
      value: `@${profile.handle}`,
      href: profile.github,
      icon: <GithubIcon size={20} />,
      external: true,
    },
    linkedin
      ? {
          id: "linkedin",
          label: "LinkedIn",
          value: "in/aziz-falah",
          href: linkedin.url,
          icon: <LinkedinIcon size={20} />,
          external: true,
        }
      : null,
    profile.whatsappLink
      ? {
          id: "whatsapp",
          label: "WhatsApp",
          value: profile.whatsapp,
          href: profile.whatsappLink,
          icon: <MessageCircle size={20} aria-hidden="true" />,
          external: true,
        }
      : null,
    profile.phone
      ? {
          id: "phone",
          label: "Phone",
          value: profile.phone,
          href: `tel:${profile.phone.replace(/\s+/g, "")}`,
          icon: <Phone size={20} aria-hidden="true" />,
          external: false,
        }
      : null,
  ].filter((channel) => channel !== null);

  return (
    <section
      aria-labelledby="contact-title"
      className="section contact"
      id="contact"
    >
      <div className="container">
        <div className="slab" data-reveal>
          <div className="slab__hazard" aria-hidden="true" />
          <span className="slab__arabic" aria-hidden="true" lang="ar" dir="rtl">
            تواصل
          </span>

          <div className="slab__meta">
            <span className="slab__idx">05</span>
            <span>Open channel</span>
            <span className="slab__rule" aria-hidden="true" />
            <span className="slab__clock">
              <MapPin size={14} aria-hidden="true" />
              {profile.location} · <LiveClock />
            </span>
          </div>

          <h2 className="slab__title" id="contact-title">
            Got a gig?
            <span>Let&rsquo;s jack in.</span>
          </h2>
          <p className="slab__lede">{profile.availability}</p>

          <div className="slab__primary">
            <a className="slab__email" href={`mailto:${profile.email}`}>
              <Mail size={20} aria-hidden="true" />
              <span>{profile.email}</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <CopyButton
              className="slab__copy"
              label="Copy email address"
              value={profile.email}
            />
          </div>

          <ul className="channels">
            {channels.map((channel) => (
              <li key={channel.id}>
                <a
                  className="channel"
                  href={channel.href}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  target={channel.external ? "_blank" : undefined}
                >
                  <span className="channel__icon">{channel.icon}</span>
                  <span className="channel__text">
                    <span className="channel__label">{channel.label}</span>
                    <span className="channel__value">{channel.value}</span>
                  </span>
                  <ArrowUpRight
                    className="channel__arrow"
                    size={18}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
