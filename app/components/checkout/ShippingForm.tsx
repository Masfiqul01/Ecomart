"use client";

import { useState } from "react";
import { DISTRICT_OPTIONS } from "@/lib/delivery-estimator";
import type { ShippingInfo } from "@/services/order.service";
import {
  getCheckoutEmailError,
  getCheckoutNameError,
  getCheckoutPhoneError,
  getCheckoutStreetError,
  getCheckoutZipError,
} from "@/lib/checkout-validation";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-secondary-container/40";

function Field({
  label,
  className,
  id,
  error,
  ...props
}: { label: string; className?: string; error?: string | null } & React.InputHTMLAttributes<HTMLInputElement>) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">
        {label}
      </label>
      <input
        id={id}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type ShippingFormProps = {
  value: ShippingInfo;
  onChange: (value: ShippingInfo) => void;
};

export function ShippingForm({ value, onChange }: ShippingFormProps) {
  const [touched, setTouched] = useState<{
    email: boolean;
    phone: boolean;
    fullName: boolean;
    street: boolean;
    zipCode: boolean;
  }>({ email: false, phone: false, fullName: false, street: false, zipCode: false });
  const setField = (field: keyof ShippingInfo) => (event: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [field]: event.target.value });
  const markTouched = (field: keyof typeof touched) => () =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  return (
    <div className="grid grid-cols-1 gap-4 rounded-xl border border-outline-variant bg-white p-4 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] sm:p-6 md:grid-cols-2">
      <Field
        label="Full Name"
        id="shipping-full-name" autoComplete="name"
        type="text"
        placeholder="Jane Doe"
        className="md:col-span-2"
        required
        value={value.fullName}
        onChange={setField("fullName")}
        onBlur={markTouched("fullName")}
        error={touched.fullName ? getCheckoutNameError(value.fullName) : null}
      />
      <Field
        label="Email Address"
        id="shipping-email" autoComplete="email"
        type="email"
        placeholder="jane@example.com"
        required
        value={value.email}
        onChange={setField("email")}
        onBlur={markTouched("email")}
        error={touched.email ? getCheckoutEmailError(value.email) : null}
      />
      <Field
        label="Phone Number"
        id="shipping-phone" autoComplete="tel"
        type="tel"
        placeholder="+880 1XXX-XXXXXX"
        required
        value={value.phone}
        onChange={setField("phone")}
        onBlur={markTouched("phone")}
        error={touched.phone ? getCheckoutPhoneError(value.phone) : null}
      />
      <Field
        label="Street Address"
        id="shipping-street" autoComplete="street-address"
        type="text"
        placeholder="123 Eco Way"
        className="md:col-span-2"
        required
        value={value.street}
        onChange={setField("street")}
        onBlur={markTouched("street")}
        error={touched.street ? getCheckoutStreetError(value.street) : null}
      />
      <div className="space-y-1.5">
        <label htmlFor="shipping-district" className="text-sm font-medium text-on-surface-variant">
          District
        </label>
        <select
          id="shipping-district"
          autoComplete="address-level2"
          required
          value={value.city}
          onChange={(event) => onChange({ ...value, city: event.target.value })}
          className={inputClass}
        >
          <option value="" disabled>
            Select your district
          </option>
          {value.city &&
            !DISTRICT_OPTIONS.some((option) => option.name === value.city) && (
              <option value={value.city}>{value.city}</option>
            )}
          {DISTRICT_OPTIONS.map((option) => (
            <option key={option.name} value={option.name}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="State"
          id="shipping-state"
          autoComplete="address-level1"
          type="text"
          placeholder="OR"
          required
          value={value.state}
          onChange={setField("state")}
        />
        <Field
          label="Zip Code"
          id="shipping-zip"
          autoComplete="postal-code"
          type="text"
          placeholder="97201"
          required
          value={value.zipCode}
          onChange={setField("zipCode")}
          onBlur={markTouched("zipCode")}
          error={touched.zipCode ? getCheckoutZipError(value.zipCode) : null}
        />
      </div>
    </div>
  );
}
