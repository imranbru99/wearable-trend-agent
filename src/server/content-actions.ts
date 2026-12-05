"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import {
  parseBounded,
  parseSort,
  slugify,
  textValue,
  validateMediaPath,
  validateSlug,
} from "@/lib/validators";

export async function savePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const title = textValue(formData.get("title"));
  const slugInput = textValue(formData.get("slug"));
  const excerpt = textValue(formData.get("excerpt"));
  const content = textValue(formData.get("content"));
  const authorName = textValue(formData.get("authorName")) || actor.name;
  const published = formData.get("published") === "yes";
  const slug = slugInput || slugify(title);
  const fail = id ? `/admin/blog/${id}` : "/admin/blog/new";
  if (!parseBounded(title, 2, 140)) redirect(`${fail}?error=title`);
  if (validateSlug(slug)) redirect(`${fail}?error=slug`);
  if (!parseBounded(excerpt, 20, 280)) redirect(`${fail}?error=excerpt`);
  if (!parseBounded(content, 40, 12000)) redirect(`${fail}?error=content`);
  if (!parseBounded(authorName, 2, 80)) redirect(`${fail}?error=name`);
  const clash = await prisma.blogPost.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) } });
  if (clash) redirect(`${fail}?error=slug-taken`);

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) redirect("/admin/blog?error=missing");
    await prisma.blogPost.update({
      where: { id },
      data: { title, slug, excerpt, content, authorName, published },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    redirect(`/admin/blog/${id}?notice=post-saved`);
  }

  const post = await prisma.blogPost.create({
    data: { title, slug, excerpt, content, authorName, published },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", post.id, title);
  redirect(`/admin/blog/${post.id}?notice=post-saved`);
}

export async function deletePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect(`/admin/blog/${id}?error=confirm`);
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, "Journal note deleted.");
  redirect("/admin/blog?notice=deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const role = textValue(formData.get("role"));
  const quote = textValue(formData.get("quote"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const published = formData.get("published") === "yes";
  const fail = "/admin/testimonials";
  if (!parseBounded(name, 2, 80)) redirect(`${fail}?error=name`);
  if (!parseBounded(role, 2, 80)) redirect(`${fail}?error=fields`);
  if (!parseBounded(quote, 20, 400)) redirect(`${fail}?error=quote`);
  if (sortOrder == null) redirect(`${fail}?error=sort-order`);
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
  } else {
    await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  redirect(`${fail}?notice=content-saved`);
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect("/admin/testimonials?error=confirm");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Quote removed.");
  redirect("/admin/testimonials?notice=deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const price = textValue(formData.get("price"));
  const period = textValue(formData.get("period")) || "month";
  const description = textValue(formData.get("description"));
  const features = textValue(formData.get("features"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const highlighted = formData.get("highlighted") === "yes";
  if (!parseBounded(name, 2, 40)) redirect("/admin/pricing?error=name");
  if (!/^[0-9]{1,6}$/.test(price)) redirect("/admin/pricing?error=price");
  if (!parseBounded(description, 10, 240)) redirect("/admin/pricing?error=excerpt");
  if (!parseBounded(features, 3, 1000)) redirect("/admin/pricing?error=features");
  if (sortOrder == null) redirect("/admin/pricing?error=sort-order");
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, name);
  redirect("/admin/pricing?notice=content-saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect("/admin/pricing?error=confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Plan removed.");
  redirect("/admin/pricing?notice=deleted");
}

export async function saveMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const name = textValue(formData.get("name"));
  const path = textValue(formData.get("path"));
  const mime = textValue(formData.get("mime"));
  const note = textValue(formData.get("note"));
  if (!parseBounded(name, 2, 80)) redirect("/admin/media?error=media");
  if (!validateMediaPath(path)) redirect("/admin/media?error=path");
  if (!parseBounded(mime, 3, 80)) redirect("/admin/media?error=media");
  if (note.length > 180) redirect("/admin/media?error=note");
  const asset = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", asset.id, path);
  redirect("/admin/media?notice=content-saved");
}

export async function deleteMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect("/admin/media?error=confirm");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Media row removed.");
  redirect("/admin/media?notice=deleted");
}
