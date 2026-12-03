import notebook from '../../../../data/water-point-statistics.ipynb?raw';

export const GET = () => new Response(notebook, {
	headers: {
		'Content-Type': 'application/x-ipynb+json; charset=utf-8',
		'Content-Disposition': 'attachment; filename="statistics.ipynb"',
	},
});
