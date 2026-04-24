import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { sampleJobs } from "@/data/sampleJobs";
import { Upload, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Apply = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [hasBankAccount, setHasBankAccount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");

  const job = sampleJobs.find((j) => j.id === jobId);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!cvFile) {
      toast.error("CV required", {
        description: "Please upload your CV.",
      });
      return;
    }

    if (!paymentMethod) {
      toast.error("Payment method required", {
        description: "Please select a payment method.",
      });
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const fullName = formData.get("fullname") as string;
      const email = formData.get("email") as string;
      const phone = formData.get("phone") as string;
      const bankName = formData.get("bankname") as string;

      console.log("Submitting application for:", fullName, email);
      console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);


      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-application-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            applicantName: fullName,
            applicantEmail: email,
            jobTitle: job.title,
            company: job.company,
            phone,
            paymentMethod,
            hasBankAccount,
            bankName: hasBankAccount === "yes" ? bankName : null,
          }),
        }
      );

      console.log("Response status:", response.status);
      const responseData = await response.json();
      console.log("Response data:", responseData);

      if (!response.ok) {
        console.error("Email error:", responseData);
        toast.error("Failed to submit application", {
          description: responseData?.error || "Please try again",
        });
        setLoading(false);
        return;
      }

    
      const { error: dbError } = await supabase
        .from("applications")
        .insert({
          applicant_name: fullName,
          applicant_email: email,
          phone,
          job_title: job.title,
          company: job.company,
          payment_method: paymentMethod,
          has_bank_account: hasBankAccount === "yes",
          bank_name: hasBankAccount === "yes" ? bankName : null,
          cv_file_name: cvFile?.name,
          status: "pending",
        });

      if (dbError) {
        console.error("Database error:", dbError);
        toast.error("Application saved but database error occurred", {
          description: "Your application was sent via email but not saved to database.",
        });
      } else {
        console.log("Application saved to database successfully");
      }

      console.log("Email sent successfully");
      toast.success("Application submitted!", {
        description: "Check your email for confirmation.",
      });

      
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("Submission failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-heading font-bold mb-4">
            Job not found
          </h1>
          <Button onClick={() => navigate("/")}>Back to Jobs</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-2xl py-12">
        <div className="mb-8">
          <p className="text-sm text-muted-foreground mb-1">Applying for</p>
          <h1 className="text-3xl font-heading font-bold">{job.title}</h1>
          <p className="text-muted-foreground">
            {job.company} · {job.location}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Info */}
          <div className="bg-card border border-border rounded-lg p-6 card-shadow space-y-4">
            <h2 className="text-lg font-heading font-semibold">
              Personal Information
            </h2>

            <div className="space-y-2">
              <Label htmlFor="fullname">Full Name</Label>
              <Input
                id="fullname"
                name="fullname"
                placeholder="John Doe"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+234 800 000 0000"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Upload CV</Label>

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors">
                {cvFile ? (
                  <div className="flex items-center gap-2 text-primary">
                    <FileText className="h-5 w-5" />
                    <span className="font-medium">{cvFile.name}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload PDF, DOC, or DOCX
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) =>
                    setCvFile(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-card border border-border rounded-lg p-6 card-shadow space-y-4">
            <h2 className="text-lg font-heading font-semibold">
              Payment Information
            </h2>

            <div className="space-y-2">
              <Label>Preferred Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="mobile-money">
                    Mobile Money
                  </SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>Do you have a valid bank account?</Label>

              <RadioGroup
                value={hasBankAccount}
                onValueChange={setHasBankAccount}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="yes" id="bank-yes" />
                  <Label htmlFor="bank-yes" className="font-normal">
                    Yes
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <RadioGroupItem value="no" id="bank-no" />
                  <Label htmlFor="bank-no" className="font-normal">
                    No
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {hasBankAccount === "yes" && (
              <div className="space-y-2">
                <Label htmlFor="bankname">
                  Bank Name (optional)
                </Label>
                <Input id="bankname" name="bankname" placeholder="e.g. PNC" />
              </div>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Application"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Apply;