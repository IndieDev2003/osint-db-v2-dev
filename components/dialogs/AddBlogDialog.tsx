import { Notebook } from "lucide-react";
import AddBlogForm from "../forms/AddBlogForm";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

function AddBlogDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" className="w-fit" />}>
        <Notebook className="size-4 mr-2" />
        Add New Blog
      </DialogTrigger>
      <DialogContent className="min-w-3xl">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center text-lg gap-2">
              <Notebook className="size-5" />
              Add New Blog
            </div>
          </DialogTitle>
          <DialogDescription>
            Create and publish a new research article or case analysis.
          </DialogDescription>
        </DialogHeader>
        <AddBlogForm />
      </DialogContent>
    </Dialog>
  );
}

export default AddBlogDialog;
