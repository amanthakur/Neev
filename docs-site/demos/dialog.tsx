"use client";

import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTrigger, Input, Label } from "@amanthakur/neev";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger icon="users">Invite a teammate</DialogTrigger>
      <DialogContent title="Invite a teammate" description="They can see orders and stock, but not payouts.">
        <div className="demo-field">
          <Label htmlFor="invite">Email</Label>
          <Input id="invite" type="email" placeholder="name@example.com" />
        </div>
        <DialogFooter>
          <DialogClose variant="ghost">Cancel</DialogClose>
          <DialogClose variant="primary">Send invite</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
