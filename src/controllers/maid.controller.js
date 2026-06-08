import Maid from "../models/Maid.js";
import { sanitizeImageFields } from "../utils/imageSanitizer.js";

export const createMaid = async (req, res) => {
  try {
    const { name, location, price, availability, experience, phone, cookingType,
      image, gender, age, idProof, workingHours, reference, description, tasks, skills, languages, priceBasis } = req.body;

    if (!name || !location || !price || !availability || !experience || !phone || !cookingType) {
      return res.status(400).json({ success: false, message: "Required fields: name, location, price, availability, experience, phone, cookingType" });
    }

    // Check if user already has a maid listing
    if (req.user && req.user._id) {
      const existing = await Maid.findOne({ userId: req.user._id });
      if (existing) {
        return res.status(409).json({ success: false, message: "You already have a maid listing. Use update instead." });
      }
    }

    const maid = await Maid.create({
      ...sanitizeImageFields({
        userId: req.user?._id,
        name, location, price, availability, experience, phone, cookingType,
        image, gender, age, idProof, workingHours, reference, description, tasks,
        skills: skills || [], languages: languages || [], priceBasis
      }),
    });

    return res.status(201).json({ success: true, message: "Maid listing created successfully", data: maid });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyMaidListing = async (req, res) => {
  try {
    const maid = await Maid.findOne({ userId: req.user._id });
    if (!maid) {
      return res.status(404).json({ success: false, message: "No maid listing found" });
    }
    return res.status(200).json({ success: true, message: "Maid listing fetched", data: maid });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMaidListing = async (req, res) => {
  try {
    const maid = await Maid.findOneAndUpdate(
      { userId: req.user._id },
      { $set: sanitizeImageFields(req.body) },
      { returnDocument: "after", runValidators: true }
    );
    if (!maid) {
      return res.status(404).json({ success: false, message: "No maid listing found to update" });
    }
    return res.status(200).json({ success: true, message: "Maid listing updated", data: maid });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllMaids = async (req, res) => {
  try {
    const { location, cookingType, minPrice, maxPrice, availability } = req.query;
    let filter = {};
    if (location) filter.location = { $regex: location, $options: "i" };
    if (cookingType) filter.cookingType = cookingType;
    if (availability) filter.availability = availability;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const maids = await Maid.find(filter).sort({ price: 1 });
    return res.status(200).json({ success: true, message: "Maids fetched", count: maids.length, data: maids });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
