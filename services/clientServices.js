const Client = require('../models/clientModel.js');
const cacheService = require('./cacheService.js');

const createClient = async (clientData) => {
    const client = await Client.findOne({ clientId: clientData.clientId });
    
    if(client) {
        return { error: 'Client already exists'};
    }

    const newClient = new Client(clientData);
    await newClient.save();
    try {
        await cacheService.cacheClientConfig(newClient);
    } catch (error) {
        console.error('Failed to cache client config after create:', error);
    }
    return newClient;
};

const getClientById = async (clientId) => {
    return await Client.findOne({ clientId });
};

const updateClient = async (clientId, updateData) => {
    const updatedClient = await Client.findOneAndUpdate(
        { clientId },
        updateData,
        { new: true, runValidators: true }
    );

    if (updatedClient) {
        try {
            await cacheService.cacheClientConfig(updatedClient);
        } catch (error) {
            console.error('Failed to cache client config after update:', error);
        }
    }

    return updatedClient;
};

const deleteClient = async (clientId) => {
    const deletedClient = await Client.findOneAndDelete({ clientId });

    if (deletedClient) {
        try {
            await cacheService.deleteClientConfig(clientId);
        } catch (error) {
            console.error('Failed to delete cached client config:', error);
        }
    }

    return deletedClient;
};

module.exports = {
    createClient,
    getClientById,
    updateClient,
    deleteClient,
};