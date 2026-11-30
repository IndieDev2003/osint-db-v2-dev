import { FileBadge2 } from "lucide-react";
import AddCaseForm from "../forms/AddCaseForm";
import { Button } from "../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer";

function AddCaseDrawer() {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button className="w-fit" />}>
        <FileBadge2 className="size-4 mr-2" />
        Add New Case
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Add New Case</DrawerTitle>
          <DrawerDescription>
            Enter the investigation case details to track leads and evidence.
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4">
          <AddCaseForm />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default AddCaseDrawer;
