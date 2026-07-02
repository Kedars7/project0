const Client = require('../models/clientModel.js');

const createClient = async (clientData) => {
    const client = await Client.findOne({ clientId: clientData.clientId });
    
    if(client) {
        return { error: 'Client already exists'};
    }

    const newClient = new Client(clientData);
    await newClient.save();
    return newClient;
};

const getClientById = async (clientId) => {
    return await Client.findOne({ clientId });
};

const updateClient = async (clientId, updateData) => {
    return await Client.findOneAndUpdate(
        { clientId },
        updateData,
        { new: true, runValidators: true }
    );
};

const deleteClient = async (clientId) => {
    return await Client.findOneAndDelete({ clientId });
};

module.exports = {
    createClient,
    getClientById,
    updateClient,
    deleteClient,
};