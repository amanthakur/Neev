"use client";

import { Button, Card, CardBody, CardFooter, CardHeader } from "@amanthakur/neev";

export default function CardDemo() {
  return (
    <Card className="demo-card">
      <CardHeader
        title="Kantha quilt restock"
        description="12 pieces arrive from Bagru on Friday."
        action={<Button variant="ghost" size="icon-sm" icon="more" aria-label="More options" />}
      />
      <CardBody>Six are already reserved by wholesale orders, so six go on the website.</CardBody>
      <CardFooter>
        <Button variant="primary">Plan listing</Button>
        <Button variant="ghost">Later</Button>
      </CardFooter>
    </Card>
  );
}
