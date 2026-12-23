import { DISTRICT_OPTIONS } from "@/lib/delivery-estimator";
import type { ShippingInfo } from "@/services/order.service";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-secondary-container/40";

function Field({
  label,
  className,
  id,
  ...props
}: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}

type ShippingFormProps = {
  value: ShippingInfo;
  onChange: (value: ShippingInfo) => void;
};

export function ShippingForm({ value, onChange }: ShippingFormProps) {
  const setField = (field: keyof ShippingInfo) => (event: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [field]: event.target.value });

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
      />
      <Field
        label="Email Address"
        id="shipping-email" autoComplete="email"
        type="email"
        placeholder="jane@example.com"
        required
        value={value.email}
        onChange={setField("email")}
      />
      <Field
        label="Phone Number"
        id="shipping-phone" autoComplete="tel"
        type="tel"
        placeholder="+880 1XXX-XXXXXX"
        required
        value={value.phone}
        onChange={setField("phone")}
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
        />
      </div>
    </div>
  );
}
