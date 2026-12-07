type Evidence = {
  _id: string | null;
  caseId: string | null;
  personId: string | string[] | null;
  personIds: string[];
  title: string;
  description?: string;
  type?: string;
  status?: string;
  source?: string;
  sourceUrl?: string;
  fileUrl?: string | null;
};
