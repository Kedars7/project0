const { createClientSchema } = require('../validations/clientValidation.js');
const clientServices = require('../services/clientServices.js');

const createClient = async (req, res) => {
	try {
		const parsed = createClientSchema.safeParse(req.body);

		if (!parsed.success) {
			return res.status(400).json({
				message: 'Invalid client data',
				errors: parsed.error.flatten()
			});
		}

		const client = await clientServices.createClient(parsed.data);

		if (client.error) {
			return res.status(409).json({
				message: client.error
			});
		}

		return res.status(201).json({
			message: 'Client created successfully',
			client
		});
	} catch (error) {
		return res.status(500).json({
			message: 'Error creating client',
			error: error.message
		});
	}
};

const getClient = async (req, res) => {
	try {
		const client = await clientServices.getClientById(req.params.clientId);

		if (!client) {
			return res.status(404).json({
				message: 'Client not found'
			});
		}

		return res.status(200).json({
			client
		});
	} catch (error) {
		return res.status(500).json({
			message: 'Error fetching client',
			error: error.message
		});
	}
};

const updateClient = async (req, res) => {
	try {
		const updatedClient = await clientServices.updateClient(req.params.clientId, req.body);

		if (!updatedClient) {
			return res.status(404).json({
				message: 'Client not found'
			});
		}

		return res.status(200).json({
			message: 'Client updated successfully',
			client: updatedClient
		});
	} catch (error) {
		return res.status(500).json({
			message: 'Error updating client',
			error: error.message
		});
	}
};

const deleteClient = async (req, res) => {
	try {
		const deletedClient = await clientServices.deleteClient(req.params.clientId);

		if (!deletedClient) {
			return res.status(404).json({
				message: 'Client not found'
			});
		}

		return res.status(200).json({
			message: 'Client deleted successfully'
		});
	} catch (error) {
		return res.status(500).json({
			message: 'Error deleting client',
			error: error.message
		});
	}
};

module.exports = {
	createClient,
	getClient,
	updateClient,
	deleteClient,
};
