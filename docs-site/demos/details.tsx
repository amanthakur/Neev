"use client";

import { Details } from "@amanthakur/neev";

export default function DetailsDemo() {
  return (
    <div className="demo-wide demo-stack">
      <div>
        <Details name="faq" summary="When do payouts arrive?" defaultOpen>
          The next working morning, for every order paid before 6 pm.
        </Details>
        <Details name="faq" summary="Can a customer change the address?">
          Yes, until the order ships. Open the order and choose Edit address.
        </Details>
        <Details name="faq" summary="How are refunds sent?">
          To the card or account the customer paid with, within 5 working days.
        </Details>
      </div>
      <Details appearance="plain" summary="Show advanced settings">
        Webhooks, API keys and the export schedule live here.
      </Details>
    </div>
  );
}
