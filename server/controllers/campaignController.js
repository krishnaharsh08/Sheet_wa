const Campaign = require('../models/Campaign');
const mongoose = require('mongoose');
const { campaigns, messages } = require('../utils/mockData');
const { v4: uuidv4 } = require('uuid');

const asyncHandler = require('../utils/asyncHandler');

exports.getCampaigns = asyncHandler(async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const userCampaigns = campaigns.filter(c => c.user === req.user._id);
        return res.json(userCampaigns);
    }

    const campaignsList = await Campaign.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(campaignsList);
});

exports.createCampaign = asyncHandler(async (req, res) => {
    const { name, sheetUrl, messageTemplate } = req.body;

    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const newCampaign = {
            _id: uuidv4(),
            user: req.user._id,
            name,
            sheetUrl,
            messageTemplate,
            status: 'draft',
            totalContacts: 0,
            sentCount: 0,
            failedCount: 0,
            createdAt: new Date()
        };
        campaigns.push(newCampaign);
        return res.status(201).json(newCampaign);
    }

    const campaign = new Campaign({
        user: req.user._id,
        name,
        sheetUrl,
        messageTemplate,
    });

    const createdCampaign = await campaign.save();
    res.status(201).json(createdCampaign);
});

exports.getCampaignById = asyncHandler(async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const campaign = campaigns.find(c => c._id === req.params.id);
        if (campaign && campaign.user === req.user._id) return res.json(campaign);
        return res.status(404).json({ message: 'Campaign not found' });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (campaign && campaign.user.toString() === req.user._id.toString()) {
        res.json(campaign);
    } else {
        res.status(404).json({ message: 'Campaign not found' });
    }
});

exports.updateCampaign = asyncHandler(async (req, res) => {
    const { name, sheetUrl, messageTemplate, status } = req.body;

    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const campaign = campaigns.find(c => c._id === req.params.id);
        if (campaign && campaign.user === req.user._id) {
            campaign.name = name || campaign.name;
            campaign.sheetUrl = sheetUrl || campaign.sheetUrl;
            campaign.messageTemplate = messageTemplate || campaign.messageTemplate;
            campaign.status = status || campaign.status;
            return res.json(campaign);
        }
        return res.status(404).json({ message: 'Campaign not found' });
    }

    const campaign = await Campaign.findById(req.params.id);

    if (campaign && campaign.user.toString() === req.user._id.toString()) {
        campaign.name = name || campaign.name;
        campaign.sheetUrl = sheetUrl || campaign.sheetUrl;
        campaign.messageTemplate = messageTemplate || campaign.messageTemplate;
        campaign.status = status || campaign.status;

        const updatedCampaign = await campaign.save();
        res.json(updatedCampaign);
    } else {
        res.status(404).json({ message: 'Campaign not found' });
    }
});

exports.logCampaignMessage = asyncHandler(async (req, res) => {
    const { phone, status, message, timestamp } = req.body;

    if (mongoose.connection.readyState !== 1) {
        // Mock Mode
        messages.push({
            id: uuidv4(),
            user: req.user._id,
            phone,
            status,
            message,
            timestamp: timestamp || new Date()
        });
        return res.json({ success: true });
    }

    // Real DB Implementation would go here
    res.json({ success: true });
});

exports.getCampaignLogs = asyncHandler(async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const userMessages = messages.filter(m => m.user === req.user._id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        return res.json(userMessages);
    }
    // Real DB - unimplemented for now, returning empty
    res.json([]);
});

