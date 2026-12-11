"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { profileSchema, toFormErrors } from "@/lib/validation";
import type { SessionUser } from "@/lib/session";

export function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: user.name,
    phone: user.phone ?? "",
    addressLine1: user.addressLine1 ?? "",
    addressLine2: user.addressLine2 ?? "",
    city: user.city ?? "",
    country: user.country ?? "",
    postalCode: user.postalCode ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  function update(field: keyof typeof values) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(toFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setMessage(null);
    setSaved(false);
    setPending(true);

    const { error } = await authClient.updateUser({
      name: parsed.data.name,
      phone: parsed.data.phone ?? "",
      addressLine1: parsed.data.addressLine1 ?? "",
      addressLine2: parsed.data.addressLine2 ?? "",
      city: parsed.data.city ?? "",
      country: parsed.data.country ?? "",
      postalCode: parsed.data.postalCode ?? "",
    });

    setPending(false);

    if (error) {
      setMessage(error.message || "We could not save your details. Please try again.");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div aria-live="polite" aria-atomic="true">
        {message ? (
          <p role="alert" className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
            {message}
          </p>
        ) : null}
        {saved ? (
          <p className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
            Your details are saved.
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="profile-name">Name</FieldLabel>
          <Input
            id="profile-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "profile-name-error" : undefined}
          />
          <FieldError id="profile-name-error">{errors.name}</FieldError>
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="profile-email">Email</FieldLabel>
          <Input id="profile-email" name="email" type="email" value={user.email} readOnly disabled />
          <p className="mt-1.5 text-[12px] text-burgundy/50">
            Contact us if you need to change this address.
          </p>
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="profile-phone" optional>
            Phone
          </FieldLabel>
          <Input
            id="profile-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+971 50 000 0000"
            value={values.phone}
            onChange={update("phone")}
            invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "profile-phone-error" : undefined}
          />
          <FieldError id="profile-phone-error">{errors.phone}</FieldError>
        </div>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-[13px] font-medium text-burgundy">
            Shipping address{" "}
            <span className="text-[11px] font-normal uppercase tracking-[0.14em] text-burgundy/45">
              Optional
            </span>
          </p>
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="profile-address1" optional>
            Address line 1
          </FieldLabel>
          <Input
            id="profile-address1"
            name="addressLine1"
            autoComplete="address-line1"
            value={values.addressLine1}
            onChange={update("addressLine1")}
            invalid={Boolean(errors.addressLine1)}
          />
          <FieldError id="profile-address1-error">{errors.addressLine1}</FieldError>
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="profile-address2" optional>
            Address line 2
          </FieldLabel>
          <Input
            id="profile-address2"
            name="addressLine2"
            autoComplete="address-line2"
            value={values.addressLine2}
            onChange={update("addressLine2")}
            invalid={Boolean(errors.addressLine2)}
          />
          <FieldError id="profile-address2-error">{errors.addressLine2}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor="profile-city" optional>
            City
          </FieldLabel>
          <Input
            id="profile-city"
            name="city"
            autoComplete="address-level2"
            value={values.city}
            onChange={update("city")}
            invalid={Boolean(errors.city)}
          />
          <FieldError id="profile-city-error">{errors.city}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor="profile-country" optional>
            Country
          </FieldLabel>
          <Input
            id="profile-country"
            name="country"
            autoComplete="country-name"
            value={values.country}
            onChange={update("country")}
            invalid={Boolean(errors.country)}
          />
          <FieldError id="profile-country-error">{errors.country}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor="profile-postal" optional>
            Postal code
          </FieldLabel>
          <Input
            id="profile-postal"
            name="postalCode"
            autoComplete="postal-code"
            value={values.postalCode}
            onChange={update("postalCode")}
            invalid={Boolean(errors.postalCode)}
          />
          <FieldError id="profile-postal-error">{errors.postalCode}</FieldError>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6")}
      >
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}
