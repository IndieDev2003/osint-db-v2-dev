import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer";
import { Button } from "../ui/button";
import { UserPlus } from "lucide-react";
import AddPersonForm from "../forms/AddPersonForm";
import { ScrollArea } from "../ui/scroll-area";

type Props = {
  caseId: string;
};

function AddPersonDrawer({ caseId }: Props) {
  if (!caseId) return null;
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button />}>
        <UserPlus />
        Add Person
      </DrawerTrigger>
      <DrawerContent className="flex h-dvh w-full flex-col sm:max-w-xl">
        <DrawerHeader className="shrink-0">
          <DrawerTitle>Add Person</DrawerTitle>
          <DrawerDescription>
            Add an individual to this investigation.
          </DrawerDescription>
        </DrawerHeader>


        <ScrollArea className="min-h-0 flex-1">
          <div className="p-4 pb-8">
            <AddPersonForm
              caseId={caseId}
            />
          </div>
        </ScrollArea>

      </DrawerContent>
    </Drawer>
  );
}

export default AddPersonDrawer;
