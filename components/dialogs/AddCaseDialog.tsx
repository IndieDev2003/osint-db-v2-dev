import AddCaseForm from "../forms/AddCaseForm";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

function AddCaseDialog() {
  return (
    <Dialog>
      <DialogTrigger>
        <Button>Add New Case</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Case</DialogTitle>
          <DialogDescription>
            Enter the investigation case details to track leads and evidence.
          </DialogDescription>
        </DialogHeader>
        <AddCaseForm />
      </DialogContent>
    </Dialog>
  );
}

export default AddCaseDialog;
