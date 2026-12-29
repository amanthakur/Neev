"use client";

import { Button, toast, useConfirm } from "@amanthakur/neev";

export default function ConfirmationDialogDemo() {
  const [confirm, dialog] = useConfirm();
  const remove = async () => {
    const yes = await confirm({
      title: "Delete 3 orders?",
      description: "The orders, their notes and their packing slips go for good. Customers are not told.",
      confirmLabel: "Delete 3 orders",
      tone: "danger",
    });
    toast(yes ? "Deleted 3 orders (not really: this is an example)" : "Nothing was deleted");
  };
  const archive = async () => {
    if (await confirm({ title: "Archive the December report?", description: "You can find it under Archived.", confirmLabel: "Archive" })) toast("Archived");
  };
  return (
    <div className="demo-row">
      <Button variant="danger" icon="trash" onClick={remove}>
        Delete 3 orders
      </Button>
      <Button onClick={archive}>Archive report</Button>
      {dialog}
    </div>
  );
}
