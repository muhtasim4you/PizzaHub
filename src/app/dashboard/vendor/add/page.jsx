"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { categories } from "@/data/menu";

export default function AddMenuPage() {
  const [submitting,setSubmitting]=useState(false);
  async function submit(event){
    event.preventDefault();
    setSubmitting(true);
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    try{
      const imageFile=form.get("image");
      if(!(imageFile instanceof File)||imageFile.size===0) throw new Error("Choose an image file to continue.");
      const uploadData=new FormData();
      uploadData.append("image",imageFile);
      const uploadResponse=await fetch("/api/uploads/images",{method:"POST",body:uploadData});
      const uploadResult=await uploadResponse.json();
      if(!uploadResponse.ok||!uploadResult.imageUrl) throw new Error(uploadResult.message||"Image upload failed.");
      const item={
        itemName:form.get("itemName"),
        category:form.get("category"),
        description:form.get("description"),
        price:Number(form.get("price")),
        location:form.get("location"),
        image:uploadResult.imageUrl,
      };
      await apiFetch("/api/menu",{method:"POST",body:JSON.stringify(item)});
      toast.success("Menu item submitted for approval.");
      formElement.reset();
    }catch(error){toast.error(error.message||"Could not submit menu item.");}
    finally{setSubmitting(false);}
  }
  return <DashboardShell role="vendor" title="Add Menu Item"><form className="dash-panel form-panel" onSubmit={submit}><h2>Create a menu item</h2><div className="form-grid"><label><span>Item name</span><input name="itemName" required placeholder="e.g. Wild Mushroom Pizza" /></label><label><span>Category</span><select name="category" required><option value="">Select category</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label><span>Price</span><input name="price" type="number" min="0.01" step="0.01" required /></label><label><span>Location</span><input name="location" required placeholder="Area / city" /></label><label className="full"><span>Description</span><textarea name="description" required placeholder="Ingredients and what makes it special" /></label><label className="full"><span>Item image file <small>Uploaded with ImgBB</small></span><input name="image" type="file" accept="image/*" required /></label></div><button className="button dark-button" disabled={submitting}>{submitting?"Submitting...":"Submit for approval"}</button></form></DashboardShell>;
}
