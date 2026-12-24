"use client";

import { useState } from "react";
import { useVendors } from "@/app/context/VendorContext";
import { MerchantMinimalHeader } from "@/app/components/vendor/register/MerchantMinimalHeader";
import { MerchantPortalHeader } from "@/app/components/vendor/register/MerchantPortalHeader";
import { RegistrationSuccess } from "@/app/components/vendor/register/RegistrationSuccess";
import { StepIndicator } from "@/app/components/vendor/register/StepIndicator";
import { Step1 } from "@/app/components/vendor/register/Step1";
import { Step2 } from "@/app/components/vendor/register/Step2";
import { Step3 } from "@/app/components/vendor/register/Step3";
import { Step4 } from "@/app/components/vendor/register/Step4";
import type { Vendor } from "@/data/vendors";
import type { VendorRegistrationData } from "@/app/types/vendor";
import {
  uploadVendorDocument,
  type VendorDocumentType,
} from "@/services/vendor-settings.service";

export default function VendorRegisterPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<VendorRegistrationData>>({});
  const [submittedVendor, setSubmittedVendor] = useState<Vendor | null>(null);
  const [documentWarnings, setDocumentWarnings] = useState<string[]>([]);
  const { addVendor } = useVendors();
  const year = new Date().getFullYear();

  const handleSubmitApplication = async (
    payout: VendorRegistrationData["payout"]
  ): Promise<{ success: true } | { success: false; error: string }> => {
    setData((prev) => ({ ...prev, payout }));

    if (!data.personal || !data.business) {
      return { success: false, error: "Something went wrong — please restart your application." };
    }

    // The account itself was already created and email-verified back in
    // Step 1 (see Step1.tsx's OTP flow) — this just finalizes the business
    // profile on top of that already-authenticated session.
    let vendor: Vendor;
    try {
      vendor = await addVendor({ personal: data.personal, business: data.business });
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Could not submit your application. Please try again.",
      };
    }

    // Save the registration documents (ID front/back from Step 3, payout
    // verification from Step 4) to the private vendor-documents bucket,
    // recorded against the vendor profile for admin review. A document
    // problem (e.g. storage not set up yet) must not fail the whole
    // registration — surface it as a warning on the success screen instead;
    // the vendor can re-upload later from Vendor Settings.
    const documents: { label: string; docType: VendorDocumentType; file: File | null; fileName: string | null }[] = [
      {
        label: "ID front",
        docType: "id_front",
        file: data.verification?.idFrontFile ?? null,
        fileName: data.verification?.idFrontFileName ?? null,
      },
      {
        label: "ID back",
        docType: "id_back",
        file: data.verification?.idBackFile ?? null,
        fileName: data.verification?.idBackFileName ?? null,
      },
      {
        label: "Payout verification document",
        docType: "payout_verification",
        file: payout.verificationDocumentFile,
        fileName: payout.verificationDocumentFileName,
      },
    ];
    const warnings: string[] = [];
    for (const doc of documents) {
      if (!doc.file) {
        if (doc.fileName) {
          warnings.push(`${doc.label} (${doc.fileName}) was not saved — please upload it again from Vendor Settings.`);
        }
        continue;
      }
      try {
        await uploadVendorDocument(vendor.id, doc.file, doc.docType);
      } catch (err) {
        warnings.push(
          `${doc.label}: ${err instanceof Error ? err.message : "could not be saved. Please upload it again from Vendor Settings."}`
        );
      }
    }
    setDocumentWarnings(warnings);
    setSubmittedVendor(vendor);
    return { success: true };
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      {step === 4 || submittedVendor ? (
        <MerchantMinimalHeader stepLabel={submittedVendor ? "Application Submitted" : "Step 4 of 4: Payout Details"} />
      ) : (
        <MerchantPortalHeader />
      )}

      <main className="w-full grow px-4 py-12 sm:px-6 sm:py-20">
        {!submittedVendor && <StepIndicator currentStep={step} />}

        {submittedVendor ? (
          <RegistrationSuccess shopName={submittedVendor.name} warnings={documentWarnings} />
        ) : (
          <>
            {step === 1 && (
              <Step1
                initialData={data.personal}
                onNext={(personal) => {
                  setData((prev) => ({ ...prev, personal }));
                  setStep(2);
                }}
              />
            )}

            {step === 2 && (
              <Step2
                initialData={data.business}
                onBack={() => setStep(1)}
                onNext={(business) => {
                  setData((prev) => ({ ...prev, business }));
                  setStep(3);
                }}
              />
            )}

            {step === 3 && (
              <Step3
                initialData={data.verification}
                onBack={() => setStep(2)}
                onNext={(verification) => {
                  setData((prev) => ({ ...prev, verification }));
                  setStep(4);
                }}
              />
            )}

            {step === 4 && data.personal && data.business && data.verification && (
              <Step4
                registrationData={{ personal: data.personal, business: data.business, verification: data.verification }}
                initialData={data.payout}
                onSubmit={handleSubmitApplication}
              />
            )}
          </>
        )}
      </main>

      <footer className="w-full border-t border-outline-variant bg-surface-container-low px-4 py-8 sm:px-6">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <span className="text-lg font-bold text-primary">EcoMarket</span>
          <div className="flex flex-wrap justify-center gap-6">
            <a href="/policies#privacy" className="text-sm text-on-surface-variant transition-colors hover:text-primary">
              Privacy Policy
            </a>
            <a href="/policies#vendor-terms" className="text-sm text-on-surface-variant transition-colors hover:text-primary">
              Terms of Service
            </a>
            <a href="/policies#compliance" className="text-sm text-on-surface-variant transition-colors hover:text-primary">
              Compliance
            </a>
            <a href="/support#security" className="text-sm text-on-surface-variant transition-colors hover:text-primary">
              Security Documentation
            </a>
          </div>
          <p className="text-sm text-on-surface-variant">
            © {year} EcoMarket Merchant Portal. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
