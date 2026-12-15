import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("Basic passage parsing", () => {
	let p = {};
	let psg = {};
	const translation_obj = {
		translation: "default",
		osis: "",
		system: "default"
	};
	beforeEach(() => {
		p = new bcv_parser(lang);
		psg = p.passage;
	});
	it("should handle start indices", () => {
		psg.books = [
			{
				start_index: 0,
				value: "Genesis"
			}, {
				start_index: 12,
				value: "N"
			}
		];
		assert.deepEqual(psg.calculate_indices("\x1f0\x1f 2:3", 0), [
			{
				start: 0,
				end: 1,
				index: 0
			}, {
				start: 2,
				end: 6,
				index: 4
			}
		]);
		assert.deepEqual(psg.calculate_indices("\x1f0\x1f 2:3-\x1e1\x1e 5", 0), [
			{
				start: 0,
				end: 1,
				index: 0
			}, {
				start: 2,
				end: 9,
				index: 4
			}, {
				start: 10,
				end: 12,
				index: 2
			}
		]);
		psg.books = [
			{
				start_index: 3,
				value: "Genesis"
			}, {
				start_index: 15,
				value: "N"
			}
		];
		assert.deepEqual(psg.calculate_indices("pre\x1f0\x1f 2:3", "0"), [
			{
				start: 0,
				end: 4,
				index: 0
			}, {
				start: 5,
				end: 9,
				index: 4
			}
		]);
		assert.deepEqual(psg.calculate_indices("pre\x1f0\x1f 2:3-\x1e1\x1e 5", 0), [
			{
				start: 0,
				end: 4,
				index: 0
			}, {
				start: 5,
				end: 12,
				index: 4
			}, {
				start: 13,
				end: 15,
				index: 2
			}
		]);
		psg.books = [
			{
				start_index: 8,
				value: "Genesis"
			}, {
				start_index: 15,
				value: "Exodus"
			}
		];
		assert.deepEqual(psg.calculate_indices("\x1f0\x1f\x1f1\x1f 6", "08"), [
			{
				start: 0,
				end: 1,
				index: 8
			}, {
				start: 2,
				end: 4,
				index: 12
			}, {
				start: 5,
				end: 7,
				index: 15
			}
		]);
	});
	it("should match absolute indices", () => {
		psg.indices = [
			{
				start: 1,
				end: 2,
				index: 1
			}, {
				start: 3,
				end: 4,
				index: 6
			}
		];
		assert.deepEqual(psg.get_absolute_indices([1, 2]), [2, 4]);
		assert.deepEqual(psg.get_absolute_indices([2, 3]), [3, 10]);
		assert.deepEqual(psg.get_absolute_indices([0, 4]), [null, 11]);
		assert.deepEqual(psg.get_absolute_indices([3, 5]), [9, null]);
	});
	it("should validate refs with starts only", () => {
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 1
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "gen",
			c: 1
		}), {
			valid: false,
			messages: {
				start_book_not_exist: true
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 51
		}), {
			valid: false,
			messages: {
				start_chapter_not_exist: 50
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 0
		}), {
			valid: false,
			messages: {
				start_chapter_is_zero: 1
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 1,
			v: "31"
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 1,
			v: 0
		}), {
			valid: false,
			messages: {
				start_verse_is_zero: 1
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 1,
			v: 32
		}), {
			valid: false,
			messages: {
				start_verse_not_exist: 31
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: "none"
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Gen",
			c: 1,
			v: "none"
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Phlm",
			c: 2
		}), {
			valid: false,
			messages: {
				start_chapter_not_exist_in_single_chapter_book: 1
			}
		});
	});
	it("should validate refs with starts and ends", () => {
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt"
		}, {
			b: "Phlm"
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt"
		}, {
			b: "Matt"
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt"
		}, {
			b: "Mal"
		}), {
			valid: false,
			messages: {
				end_book_before_start: true
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt",
			c: "five"
		}, {
			b: "Phlm",
			c: "one"
		}), {
			valid: true,
			messages: {
				end_chapter_not_exist_in_single_chapter_book: 1
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt",
			c: 5,
			v: "six"
		}, {
			b: "Phlm",
			c: 2
		}), {
			valid: true,
			messages: {
				end_chapter_not_exist_in_single_chapter_book: 1
			}
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Matt",
			c: 50,
			v: 12
		}, {
			b: "Matt",
			c: 2
		}), {
			valid: false,
			messages: {
				start_chapter_not_exist: 28,
				end_chapter_before_start: true
			}
		});
	});
	it("should validate start refs", () => {
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt"
		}, {}), [true, {}]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: 5
		}, {}), [true, {}]);
		assert.deepEqual(psg.validate_start_ref("default", {}, {}), [
			false, {
				start_book_not_defined: true
			}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: "five"
		}, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: 5,
			v: 10
		}, {}), [true, {}]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: 5,
			v: "ten"
		}, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: "five",
			v: "ten"
		}, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			v: 10
		}, {}), [true, {}]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			v: "ten"
		}, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: 5,
			v: 100
		}, {}), [
			false, {
				start_verse_not_exist: 48
			}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "Matt",
			c: 100,
			v: 100
		}, {}), [
			false, {
				start_chapter_not_exist: 28
			}
		]);
		assert.deepEqual(psg.validate_start_ref("default", {
			b: "None",
			c: 2,
			v: 1
		}, {}), [
			false, {
				start_book_not_exist: true
			}
		]);
	});
	it("should validate end refs", () => {
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt"
		}, {
			b: "Mark"
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Mark"
		}, {
			b: "Matt"
		}, true, {}), [
			false, {
				end_book_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {}, {}, {}, {}, {}), [
			false, {
				end_book_not_exist: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Mark",
			c: 4
		}, {
			b: "Matt",
			c: 5
		}, true, {}), [
			false, {
				end_book_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "None",
			c: 5
		}, {
			b: "Mark",
			c: 4
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_ref(null, {
			b: "None",
			c: 5
		}, {
			b: "Mark",
			c: 4
		}), {
			valid: false,
			messages: {
				start_book_not_exist: true
			}
		});
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5
		}, {
			b: "Matt",
			c: 6
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 10
		}, {
			b: "Matt",
			c: 4,
			v: 10
		}, true, {}), [
			false, {
				end_chapter_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt"
		}, {
			b: "Matt",
			c: 4
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 1
		}, {
			b: "Matt",
			c: 0
		}, true, {}), [
			false, {
				end_chapter_is_zero: 1,
				end_chapter_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt"
		}, {
			b: "Matt",
			c: 0
		}, true, {}), [
			false, {
				end_chapter_is_zero: 1,
				end_chapter_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 2
		}, {
			b: "Matt",
			c: "four"
		}, true, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5
		}, {
			b: "Matt",
			c: 5,
			v: 4
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 4
		}, {
			b: "Matt",
			c: 5,
			v: 4
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 4
		}, {
			b: "Matt",
			c: 5,
			v: 6
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 4
		}, {
			b: "Matt",
			c: 5,
			v: 1000
		}, true, {}), [
			true, {
				end_verse_not_exist: 48
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 4
		}, {
			b: "Matt",
			c: 5,
			v: 3
		}, true, {}), [
			false, {
				end_verse_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 7
		}, {
			b: "Matt",
			c: 5,
			v: "eight"
		}, true, {}), [
			true, {}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: "seven"
		}, {
			b: "Matt",
			c: 5,
			v: "eight"
		}, true, {}), [
			false, {
				end_verse_before_start: true
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: 7
		}, {
			b: "Matt",
			c: 5,
			v: 100
		}, true, {}), [
			true, {
				end_verse_not_exist: 48
			}
		]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: 5,
			v: "seven"
		}, {
			b: "Matt",
			c: 5,
			v: 8
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: "four",
			v: "seven"
		}, {
			b: "Matt",
			c: 5,
			v: 8
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt",
			c: null,
			v: 7
		}, {
			b: "Matt",
			c: null,
			v: 8
		}, true, {}), [true, {}]);
		assert.deepEqual(psg.validate_end_ref("default", {
			b: "Matt"
		}, {
			b: "Exod",
			c: "one",
			v: "two"
		}, true, {}), [
			false, {
				end_book_before_start: true			}
		]);
	});
	it("should handle translations", () => {
		assert.deepEqual(psg.validate_ref([
			{
				translation: "default",
				osis: "",
				system: "default"
			}, {
				translation: "niv",
				system: "default"
			}
		], {
			b: "1Pet",
			c: 3
		}), {
			valid: true,
			messages: {}
		});
		assert.deepEqual(psg.validate_ref([
			{
				no_key: "none"
			}
		], {
			b: "Obad",
			c: 1
		}), {
			valid: false,
			messages: { translation_invalid: [{ no_key: "none"}] }
		});
		assert.deepEqual(psg.validate_ref(null, {
			b: "Obad",
			c: 1,
			"translations": null
		}), {
			valid: true,
			messages: {start_chapter_1: 1}
		});
		assert.deepEqual(psg.validate_ref("12", {
			b: "Obad",
			c: 1
		}), {
			valid: true,
			messages: {start_chapter_1: 1}
		});
		assert.deepEqual(psg.validate_ref(12, {
			b: "Obad",
			c: 1
		}), {
			valid: true,
			messages: {start_chapter_1: 1}
		});
		assert.deepEqual(psg.validate_ref([12], {
			b: "Obad",
			c: 1
		}), {
			valid: false,
			messages: {
				translation_invalid: [12]
			}
		});
		assert.deepEqual(psg.validate_ref([], {
			b: "Obad",
			c: 1
		}), {
			valid: true,
			messages: {start_chapter_1: 1}
		});
		assert.throws(() => {
			psg.validate_ref([null], {
				b: "Obad",
				c: 1
			});
		});
	});
	it("should handle bvs posing as bcs", () => {
		psg.books = [];
		psg.books[0] = {
			parsed: ["Phlm"]
		};
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					absolute_indices: [0, 3],
					value: 0
				}, {
					type: "c",
					absolute_indices: [5, 6],
					value: [
						{
							type: "integer",
							absolute_indices: [5, 6],
							value: 2
						}
					]
				}
			]
		}, [], {
			b: "Gen",
			c: 6,
			v: 6
		}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							absolute_indices: [0, 3],
							value: 0
						}, {
							type: "c",
							absolute_indices: [5, 6],
							value: [
								{
									type: "integer",
									absolute_indices: [5, 6],
									value: 2
								}
							]
						}
					],
					start_context: {
						b: "Gen",
						c: 6,
						v: 6
					},
					passages: [
						{
							start: {
								b: "Phlm",
								c: 1,
								v: 2
							},
							end: {
								b: "Phlm",
								c: 1,
								v: 2
							},
							valid: {
								valid: true,
								messages: {
									start_chapter_not_exist_in_single_chapter_book: 1
								}
							}
						}
					]
				}
			], {
				b: "Phlm",
				c: 1,
				v: 2
			}
		]);
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					absolute_indices: [0, 3],
					value: 0
				}, {
					type: "c",
					absolute_indices: [5, 6],
					value: [
						{
							type: "integer",
							absolute_indices: [5, 6],
							value: 7
						}
					]
				}
			]
		}, [], {
			b: "Gen",
			c: 6,
			v: 6
		}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							absolute_indices: [0, 3],
							value: 0
						}, {
							type: "c",
							absolute_indices: [5, 6],
							value: [
								{
									type: "integer",
									absolute_indices: [5, 6],
									value: 7
								}
							]
						}
					],
					start_context: {
						b: "Gen",
						c: 6,
						v: 6
					},
					passages: [
						{
							start: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							end: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							valid: {
								valid: true,
								messages: {
									start_chapter_not_exist_in_single_chapter_book: 1
								}
							}
						}
					]
				}
			], {
				b: "Phlm",
				c: 1,
				v: 7
			}
		]);
		psg.books[0] = {
			parsed: ["Phlm", "Phil"]
		};
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					value: 0
				}, {
					type: "c",
					value: [
						{
							type: "integer",
							value: 2
						}
					]
				}
			]
		}, [], {
			translations: [
				{
					translation: "niv",
					osis: "NIV",
					system: "default"
				}, {
					translation: "kjv",
					osis: "KJV",
					system: "default"
				}
			]
		}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							value: 0
						}, {
							type: "c",
							value: [
								{
									type: "integer",
									value: 2
								}
							]
						}
					],
					start_context: {
						translations: [
							{
								translation: "niv",
								osis: "NIV",
								system: "default"
							}, {
								translation: "kjv",
								osis: "KJV",
								system: "default"
							}
						]
					},
					passages: [
						{
							start: {
								b: "Phlm",
								c: 1,
								v: 2
							},
							end: {
								b: "Phlm",
								c: 1,
								v: 2
							},
							valid: {
								valid: true,
								messages: {
									start_chapter_not_exist_in_single_chapter_book: 1
								}
							},
							alternates: [
								{
									start: {
										b: "Phil",
										c: 2
									},
									end: {
										b: "Phil",
										c: 2
									},
									valid: {
										valid: true,
										messages: {}
									}
								}
							],
							translations: [
								{
									translation: "niv",
									osis: "NIV",
									system: "default"
								}, {
									translation: "kjv",
									osis: "KJV",
									system: "default"
								}
							]
						}
					]
				}
			], {
				b: "Phlm",
				c: 1,
				v: 2,
				translations: [
					{
						translation: "niv",
						osis: "NIV",
						system: "default"
					}, {
						translation: "kjv",
						osis: "KJV",
						system: "default"
					}
				]
			}
		]);
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					value: 0
				}, {
					type: "c",
					value: [
						{
							type: "integer",
							value: 7
						}
					]
				}
			]
		}, [], {
			translations: [
				{
					translation: "niv",
					osis: "NIV",
					system: "default"
				}, {
					translation: "kjv",
					osis: "KJV",
					system: "default"
				}
			]
		}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							value: 0
						}, {
							type: "c",
							value: [
								{
									type: "integer",
									value: 7
								}
							]
						}
					],
					start_context: {
						translations: [
							{
								translation: "niv",
								osis: "NIV",
								system: "default"
							}, {
								translation: "kjv",
								osis: "KJV",
								system: "default"
							}
						]
					},
					passages: [
						{
							start: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							end: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							valid: {
								valid: true,
								messages: {
									start_chapter_not_exist_in_single_chapter_book: 1
								}
							},
							alternates: [
								{
									start: {
										b: "Phil",
										c: 7
									},
									end: {
										b: "Phil",
										c: 7
									},
									valid: {
										valid: false,
										messages: {
											start_chapter_not_exist: 4
										}
									}
								}
							],
							translations: [
								{
									translation: "niv",
									osis: "NIV",
									system: "default"
								}, {
									translation: "kjv",
									osis: "KJV",
									system: "default"
								}
							]
						}
					]
				}
			], {
				b: "Phlm",
				c: 1,
				v: 7,
				translations: [
					{
						translation: "niv",
						osis: "NIV",
						system: "default"
					}, {
						translation: "kjv",
						osis: "KJV",
						system: "default"
					}
				]
			}
		]);
		psg.books[0] = {
			parsed: ["Phil", "Phlm"]
		};
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					absolute_indices: [0, 3],
					value: 0
				}, {
					type: "c",
					value: [
						{
							type: "integer",
							absolute_indices: [5, 6],
							value: 2
						}
					]
				}
			]
		}, [], {}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							absolute_indices: [0, 3],
							value: 0
						}, {
							type: "c",
							value: [
								{
									type: "integer",
									absolute_indices: [5, 6],
									value: 2
								}
							]
						}
					],
					start_context: {},
					passages: [
						{
							start: {
								b: "Phil",
								c: 2
							},
							end: {
								b: "Phil",
								c: 2
							},
							valid: {
								valid: true,
								messages: {}
							},
							alternates: [
								{
									start: {
										b: "Phlm",
										c: 1,
										v: 2
									},
									end: {
										b: "Phlm",
										c: 1,
										v: 2
									},
									valid: {
										valid: true,
										messages: {
											start_chapter_not_exist_in_single_chapter_book: 1
										}
									}
								}
							]
						}
					]
				}
			], {
				b: "Phil",
				c: 2
			}
		]);
		assert.deepEqual(psg.bc({
			absolute_indices: [0, 6],
			value: [
				{
					type: "b",
					absolute_indices: [0, 3],
					value: 0
				}, {
					type: "c",
					absolute_indices: [5, 6],
					value: [
						{
							type: "integer",
							absolute_indices: [5, 6],
							value: 7
						}
					]
				}
			]
		}, [], {
			b: "Gen",
			c: 6,
			v: 6
		}), [
			[
				{
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							absolute_indices: [0, 3],
							value: 0
						}, {
							type: "c",
							absolute_indices: [5, 6],
							value: [
								{
									type: "integer",
									absolute_indices: [5, 6],
									value: 7
								}
							]
						}
					],
					start_context: {
						b: "Gen",
						c: 6,
						v: 6
					},
					passages: [
						{
							start: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							end: {
								b: "Phlm",
								c: 1,
								v: 7
							},
							valid: {
								valid: true,
								messages: {
									start_chapter_not_exist_in_single_chapter_book: 1
								}
							},
							alternates: [
								{
									start: {
										b: "Phil",
										c: 7
									},
									end: {
										b: "Phil",
										c: 7
									},
									valid: {
										valid: false,
										messages: {
											start_chapter_not_exist: 4
										}
									}
								}
							]
						}
					]
				}
			], {
				b: "Phlm",
				c: 1,
				v: 7
			}
		]);
	});
	it("should handle `bc_title`s", () => {
		psg.books = [{}];
		psg.books[0].parsed = ["Phil", "Phlm", "Ps"];
		assert.deepEqual(psg.bc_title({
			type: "bc_title",
			indices: [0, 10],
			absolute_indices: [0, 12],
			value: [
				{
					type: "bc",
					absolute_indices: [0, 6],
					value: [
						{
							type: "b",
							absolute_indices: [0, 5],
							value: 0
						}, {
							type: "c",
							absolute_indices: [5, 6],
							value: [
								{
									type: "integer",
									absolute_indices: [5, 6],
									value: 7
								}
							]
						}
					]
				}, {
					type: "title",
					value: ["title"],
					indices: [5, 9]
				}
			]
		}, [], {}), [
			[
				{
					type: "bcv",
					indices: [0, 10],
					absolute_indices: [0, 12],
					value: [
						{
							type: "bc",
							absolute_indices: [0, 6],
							value: [
								{
									type: "b",
									absolute_indices: [0, 5],
									value: 0
								}, {
									type: "c",
									absolute_indices: [5, 6],
									value: [
										{
											type: "integer",
											absolute_indices: [5, 6],
											value: 7
										}
									]
								}
							],
							start_context: {},
							passages: [
								{
									start: {
										b: "Ps",
										c: 7
									},
									end: {
										b: "Ps",
										c: 7
									},
									valid: {
										valid: true,
										messages: {}
									}
								}
							]
						}, {
							type: "v",
							original_type: "title",
							value: [
								{
									type: "integer",
									value: 1,
									indices: [5, 9]
								}
							],
							indices: [5, 9]
						}
					],
					start_context: {},
					passages: [
						{
							start: {
								b: "Ps",
								c: 7,
								v: 1
							},
							end: {
								b: "Ps",
								c: 7,
								v: 1
							},
							valid: {
								valid: true,
								messages: {}
							}
						}
					]
				}
			], {
				b: "Ps",
				c: 7,
				v: 1
			}
		]);
	});
	it("should adjust `RegExp.lastIndex` correctly", () => {
		assert.equal(p.matcher.adjust_regexp_end([], 10, 10), 0);
		assert.equal(p.matcher.adjust_regexp_end([], 10, 9), 1);
		assert.equal(p.matcher.adjust_regexp_end([
			{}, {
				indices: [0, 5]
			}
		], 10, 10), 4);
		assert.equal(p.matcher.adjust_regexp_end([
			{}, {
				indices: [0, 9]
			}
		], 10, 10), 0);
	});
	it("should handle `next_v` correctly", () => {
		p.parse("Gen 1:2a");
		let passage = {
			"type": "next_v",
			"value": [
				{
					"type": "bcv",
					"value": [
						{
							"type": "bc",
							"value": [
								{
									"type": "b",
									"value": 0,
									"indices": [0, 2]
								}, {
									"type": "c",
									"value": [
										{
											"type": "integer",
											"value": 1,
											"indices": [4, 4]
										}
									],
									"indices": [4, 4]
								}
							],
							"indices": [0, 4]
						}, {
							"type": "v",
							"value": [
								{
									"type": "integer",
									"value": 2,
									"indices": [6, 6]
								}
							],
							"indices": [6, 6]
						}
					],
					"indices": [0, 7]
				}
			],
			"indices": [0, 7]
		};
		let [out, context] = p.passage.next_v(passage, [], {});
		assert.deepEqual(context, {
			b: "Gen",
			c: 1,
			v: 3
		});
		assert.deepEqual(out[0].absolute_indices, [0, 8]);
		p.parse("Gen 6f");
		passage = {
			"type": "next_v",
			"value": [
				{
					"type": "bc",
					"value": [
						{
							"type": "b",
							"value": 0,
							"indices": [0, 2]
						}, {
							"type": "c",
							"value": [
								{
									"type": "integer",
									"value": 6,
									"indices": [4, 4]
								}
							],
							"indices": [4, 4]
						}
					],
					"indices": [0, 4]
				}
			],
			"indices": [0, 5]
		};
		[out, context] = p.passage.next_v(passage, [], {});
		assert.deepEqual(context, {
			b: "Gen",
			c: 7
		});
		assert.deepEqual(out[0].absolute_indices, [0, 6]);
	});
});

describe("Parsing with context", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
		p.options.osis_compaction_strategy = "b";
		p.options.sequence_combination_strategy = "combine";
	});
	it("should handle book context", () => {
		assert.deepEqual(p.parse_with_context("2", "Gen").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 1]
			}
		]);
		assert.deepEqual(p.parse_with_context("2:3", "Gen").osis_and_indices(), [
			{
				osis: "Gen.2.3",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("2ff", "Gen").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.50",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("verse 2", "Gen").osis_and_indices(), [
			{
				osis: "Gen.1.2",
				translations: [""],
				indices: [0, 7]
			}
		]);
		assert.deepEqual(p.parse_with_context("ch. 2-10", "Gen").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.10",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse_with_context("chapter 6", "Gen").osis_and_indices(), [
			{
				osis: "Gen.6",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse_with_context("and 6 KJV", "Gen").osis_and_indices(), [
			{
				osis: "Gen.6",
				translations: ["KJV"],
				indices: [4, 9]
			}
		]);
	});
	it("should handle a bookless context string", () => {
		// The context string never matches a book, so the match is a verse with no book: invalid, with no output.
		const p_bookless = p.parse_with_context("verse 5", "chapter 3");
		assert.equal(p_bookless.osis(), "");
		assert.deepEqual(p_bookless.entities[0].passages[0].valid, { valid: false, messages: { start_book_not_defined: true } });
		assert.equal(p_bookless.entities[0].passages[0].start.b, undefined);
	});
	it("should handle chapter context", () => {
		assert.deepEqual(p.parse_with_context("2", "Gen 1").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 1]
			}
		]);
		assert.deepEqual(p.parse_with_context("2:3", "Gen 1").osis_and_indices(), [
			{
				osis: "Gen.2.3",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("2ff", "Gen 1").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.50",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("verse 16a", "John 3").osis_and_indices(), [
			{
				osis: "John.3.16",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse_with_context("ch. 2-10", "Gen 8").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.10",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse_with_context("chapter 6", "Gen 1").osis_and_indices(), [
			{
				osis: "Gen.6",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse_with_context("and 6 KJV", "Gen 5").osis_and_indices(), [
			{
				osis: "Gen.6",
				translations: ["KJV"],
				indices: [4, 9]
			}
		]);
		assert.equal(p.parse_with_context("verse 2", "Genesis 3").osis(), "Gen.3.2");
	});
	it("should handle verse context", () => {
		assert.deepEqual(p.parse_with_context("2", "Gen 1:5").osis_and_indices(), [
			{
				osis: "Gen.1.2",
				translations: [""],
				indices: [0, 1]
			}
		]);
		assert.deepEqual(p.parse_with_context("2:3", "Gen 1:6").osis_and_indices(), [
			{
				osis: "Gen.2.3",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("2ff", "Gen 1:8").osis_and_indices(), [
			{
				osis: "Gen.1.2-Gen.1.31",
				translations: [""],
				indices: [0, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("verse 16", "John 3:2").osis_and_indices(), [
			{
				osis: "John.3.16",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse_with_context("ch. 2-10", "Gen 1:5").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.10",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse_with_context("chapter 6", "Gen 1:7").osis_and_indices(), [
			{
				osis: "Gen.6",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse_with_context("and 6 KJV", "Gen 17:5").osis_and_indices(), [
			{
				osis: "Gen.17.6",
				translations: ["KJV"],
				indices: [4, 9]
			}
		]);
	});
	it("should handle sequences", () => {
		assert.deepEqual(p.parse_with_context("19-80,4,5,20:6-10", "Gen 17:5").osis_and_indices(), [
			{
				osis: "Gen.17.19-Gen.17.27,Gen.17.4-Gen.17.5,Gen.20.6-Gen.20.10",
				translations: [""],
				indices: [0, 17]
			}
		]);
		assert.deepEqual(p.parse_with_context("19:2-80,4,5,20:6-10", "Gen 17:5").osis_and_indices(), [
			{
				osis: "Gen.19.2-Gen.19.38,Gen.19.4-Gen.19.5,Gen.20.6-Gen.20.10",
				translations: [""],
				indices: [0, 19]
			}
		]);
	});
	it("should handle translations", () => {
		assert.deepEqual(p.parse_with_context("15", "3 John 14 NIV").osis_and_indices(), [
			{
				osis: "3John.1.15",
				translations: [""],
				indices: [0, 2]
			}
		]);
		assert.deepEqual(p.parse_with_context("15 NIV", "3 John 14 NIV").osis_and_indices(), []);
	});
	it("should handle unusual cases", () => {
		assert.deepEqual(p.parse_with_context("-16", "Gen 14").osis_and_indices(), [
			{
				osis: "Gen.16",
				translations: [""],
				indices: [1, 3]
			}
		]);
		assert.deepEqual(p.parse_with_context("Exodus 22", "Gen 14").osis_and_indices(), [
			{
				osis: "Exod.22",
				translations: [""],
				indices: [0, 9]
			}
		]);
	});
	it("should handle lack of context", () => {
		assert.deepEqual(p.parse_with_context("16", "none").osis_and_indices(), []);
		assert.throws(() => {
			p.parse_with_context("16", null).osis_and_indices();
		});
		assert.deepEqual(p.parse_with_context("chapter 22", "see").osis_and_indices(), []);
	});
	it("should not find matches in a few places", () => {
		assert.deepEqual(p.parse_with_context("ff", "Gen 17").osis_and_indices(), []);
		assert.deepEqual(p.parse_with_context("a", "Gen 17:4").osis_and_indices(), []);
		assert.deepEqual(p.parse_with_context("and", "Gen 17:5").osis_and_indices(), []);
	});
});

describe("Parsing", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
		p.set_options({
			osis_compaction_strategy: "b",
			sequence_combination_strategy: "combine"
		});
	});
	it("should handle books", () => {
		p.options.book_alone_strategy = "full";
		assert.deepEqual(p.parse("Genesis").osis_and_indices(), [
			{
				osis: "Gen",
				indices: [0, 7],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("1\u00a0Cor").osis_and_indices(), [
			{
				osis: "1Cor",
				indices: [0, 5],
				translations: [""]
			}
		]);
	});
	it("should handle bcs", () => {
		assert.deepEqual(p.parse("Genesis ch 3 (NIV, ESV)").osis_and_indices(), [
			{
				osis: "Gen.3",
				translations: ["NIV", "ESV"],
				indices: [0, 23]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1:2-ch 7").osis_and_indices(), [
			{
				osis: "Gen.1.2-Gen.7.24",
				translations: [""],
				indices: [0, 16]
			}
		]);
		assert.deepEqual(p.parse("and Gen 1 5, Jere 2-3 see my Genesis ch 6 (NIV, ESV)").osis_and_indices(), [
			{
				osis: "Gen.1.5,Jer.2-Jer.3",
				translations: [""],
				indices: [4, 21]
			}, {
				osis: "Gen.6",
				translations: ["NIV", "ESV"],
				indices: [29, 52]
			}
		]);
		assert.deepEqual(p.parse("Jer.5.ESV").osis_and_indices(), [
			{
				osis: "Jer.5",
				indices: [0, 9],
				translations: ["ESV"]
			}
		]);
		assert.deepEqual(p.parse("Matt 1 ESV, Matt 2 NIV").osis_and_indices(), [
			{
				osis: "Matt.1",
				indices: [0, 10],
				translations: ["ESV"]
			}, {
				osis: "Matt.2",
				indices: [12, 22],
				translations: ["NIV"]
			}
		]);
		assert.deepEqual(p.parse("Matt 1 1st to see").osis_and_indices(), [
			{
				osis: "Matt.1",
				indices: [0, 6],
				translations: [""]
			}
		]);
	});
	it("should handle bvs", () => {
		assert.equal(p.parse("Genesis verse 2").osis(), "Gen.1.2");
		assert.equal(p.parse("Philemon verse 3").osis(), "Phlm.1.3");
		assert.equal(p.parse("Philemon 4").osis(), "Phlm.1.4");
		assert.equal(p.parse("Philemon 5-6").osis(), "Phlm.1.5-Phlm.1.6");
		assert.equal(p.parse("Genesis verse 7-8").osis(), "Gen.1.7-Gen.1.8");
		assert.equal(p.parse("Philemon verse9- Philemon verse 10").osis(), "Phlm.1.9-Phlm.1.10");
		assert.equal(p.parse("Philemon verse 11, Philemon verse 12").osis(), "Phlm.1.11-Phlm.1.12");
		assert.equal(p.parse("Genesis 13a").osis(), "Gen.13");
	});
	it("should handle ranges", () => {
		assert.deepEqual(p.parse("Genesis 1-2").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.2",
				translations: [""],
				indices: [0, 11]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-2 ESV, NIV").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.2",
				translations: ["ESV", "NIV"],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-2 [ESV, NIV]").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.2",
				translations: ["ESV", "NIV"],
				indices: [0, 22]
			}
		]);
		assert.deepEqual(p.parse("(Genesis 1-2 (ESV, NIV))").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.2",
				translations: ["ESV", "NIV"],
				indices: [1, 23]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-Jeremiah 2").osis_and_indices(), [
			{
				osis: "Gen.1-Jer.2",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-Jeremiah 2:5").osis_and_indices(), [
			{
				osis: "Gen.1.1-Jer.2.5",
				translations: [""],
				indices: [0, 22]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-Jeremiah 2:100").osis_and_indices(), [
			{
				osis: "Gen.1-Jer.2",
				translations: [""],
				indices: [0, 24]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-1:2").osis_and_indices(), [
			{
				osis: "Gen.1.1-Gen.1.2",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-2:1").osis_and_indices(), [
			{
				osis: "Gen.1.1-Gen.2.1",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-2:100").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.2",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Philemon 1").osis_and_indices(), [
			{
				osis: "Phlm",
				translations: [""],
				indices: [0, 10]
			}
		]);
		assert.deepEqual(p.parse("Philemon 1-10").osis_and_indices(), [
			{
				osis: "Phlm.1.1-Phlm.1.10",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Philemon 2-10").osis_and_indices(), [
			{
				osis: "Phlm.1.2-Phlm.1.10",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Philemon 1-1:10").osis_and_indices(), [
			{
				osis: "Phlm.1.1-Phlm.1.10",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Philemon 2-100").osis_and_indices(), [
			{
				osis: "Phlm.1.2-Phlm.1.25",
				translations: [""],
				indices: [0, 14]
			}
		]);
		assert.deepEqual(p.parse("Philemon 1-68").osis_and_indices(), [
			{
				osis: "Phlm",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Philemon 2").osis_and_indices(), [
			{
				osis: "Gen.2.1-Phlm.1.2",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Philemon 1").osis_and_indices(), [
			{
				osis: "Gen.2-Phlm.1",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1:2-Philemon 2").osis_and_indices(), [
			{
				osis: "Gen.1.2-Phlm.1.2",
				translations: [""],
				indices: [0, 22]
			}
		]);
		assert.deepEqual(p.parse("Philemon 2-Hebrews 2").osis_and_indices(), [
			{
				osis: "Phlm.1.2-Heb.2.18",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Philem 1-Hebrews 2").osis_and_indices(), [
			{
				osis: "Phlm.1-Heb.2",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("jo 1-2").osis_and_indices(), [
			{
				osis: "John.1-John.2",
				translations: [""],
				indices: [0, 6]
			}
		]);
		assert.deepEqual(p.parse("Jeremiah 2-Genesis 1").osis_and_indices(), [
			{
				osis: "Jer.2,Gen.1",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Genesis 51-Jeremiah 6").osis_and_indices(), [
			{
				osis: "Jer.6",
				translations: [""],
				indices: [11, 21]
			}
		]);
		assert.deepEqual(p.parse("Devotions: John 10:22-42  vs 27 \"My sheep hear my voice").osis_and_indices(), [
			{
				osis: "John.10.22-John.21.25",
				translations: [""],
				indices: [11, 31]
			}
		]);
	});
	it("should match integers correctly", () => {
		assert.equal(p.parse("Zechariah 2").osis(), "Zech.2");
		assert.equal(p.parse("Zechariah 12").osis(), "Zech.12");
		assert.equal(p.parse("Zechariah 12").osis(), "Zech.12");
		assert.equal(p.parse("Zechariah 120").osis(), "");
		assert.equal(p.parse("Zechariah 1000").osis(), "");
		assert.equal(p.parse("Zechariah 1,000").osis(), "");
		assert.equal(p.parse("Zechariah 12,000").osis(), "");
		assert.equal(p.parse("Zechariah 120,000").osis(), "");
	});
	it("should handle book ranges with an `ignore` `book_sequence_strategy` and an `ignore` `book_range_strategy`", () => {
		p.options.book_alone_strategy = "ignore";
		p.options.book_sequence_strategy = "ignore";
		p.options.book_range_strategy = "ignore";
		assert.equal(p.parse("Gen-Jeremiah").osis(), "");
		assert.deepEqual(p.parse("Genesis 1-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.1",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.equal(p.parse("Jeremiah-Isaiah").osis(), "");
		assert.equal(p.parse("Genesis-Philemon").osis(), "");
		assert.deepEqual(p.parse("Genesis-Philemon 1").osis_and_indices(), [
			{
				osis: "Phlm",
				translations: [""],
				indices: [8, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-Genesis").osis_and_indices(), [
			{
				osis: "Gen.1",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Genesis").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Philemon").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Genesis-Philemon 2").osis_and_indices(), [
			{
				osis: "Phlm.1.2",
				translations: [""],
				indices: [8, 18]
			}
		]);
		assert.equal(p.parse("Luke-Acts").osis(), "");
		assert.deepEqual(p.parse("Gen-Exodus 2 (NIV)").osis_and_indices(), [
			{
				osis: "Exod.2",
				translations: ["NIV"],
				indices: [4, 18]
			}
		]);
		assert.deepEqual(p.parse("Gen 2-Exodus (NIV)").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
	});
	it("should handle book ranges with an `ignore` `book_sequence_strategy` and an `include` `book_range_strategy`", () => {
		p.options.book_alone_strategy = "ignore";
		p.options.book_sequence_strategy = "ignore";
		p.options.book_range_strategy = "include";
		assert.equal(p.parse("Gen-Jeremiah").osis(), "Gen-Jer");
		assert.deepEqual(p.parse("Genesis 1-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen-Jer",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.2-Jer.52",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.equal(p.parse("Jeremiah-Isaiah").osis(), "");
		assert.deepEqual(p.parse("Genesis-Philemon").osis_and_indices(), [
			{
				osis: "Gen-Phlm",
				translations: [""],
				indices: [0, 16]
			}
		]);
		assert.equal(p.parse("Genesis-Philemon 1").osis(), "Gen-Phlm");
		assert.equal(p.parse("Genesis 1-Genesis").osis(), "Gen");
		assert.deepEqual(p.parse("Genesis 2-Genesis").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.50",
				translations: [""],
				indices: [0, 17]
			}
		]);
		assert.equal(p.parse("Genesis 2-Philemon").osis(), "Gen.2-Phlm.1");
		assert.equal(p.parse("Genesis-Philemon 2").osis(), "Gen.1.1-Phlm.1.2");
		assert.equal(p.parse("Luke-Acts").osis(), "Luke-Acts");
		assert.deepEqual(p.parse("Gen-Exodus 2 (NIV)").osis_and_indices(), [
			{
				osis: "Gen.1-Exod.2",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Gen 2-Exodus (NIV)").osis_and_indices(), [
			{
				osis: "Gen.2-Exod.40",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
	});
	it("should handle book ranges with an `include` `book_sequence_strategy` and an `ignore` `book_range_strategy`", () => {
		p.options.book_alone_strategy = "full";
		p.options.book_sequence_strategy = "include";
		p.options.book_range_strategy = "ignore";
		assert.equal(p.parse("Gen-Jeremiah").osis(), "");
		assert.deepEqual(p.parse("Genesis 1-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.1",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.equal(p.parse("Jeremiah-Isaiah").osis(), "Jer,Isa");
		assert.deepEqual(p.parse("Genesis-Philemon").osis_and_indices(), []);
		assert.equal(p.parse("Genesis-Philemon 1").osis(), "Phlm");
		assert.equal(p.parse("Genesis 1-Genesis").osis(), "Gen.1");
		assert.deepEqual(p.parse("Genesis 2-Genesis").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.equal(p.parse("Genesis 2-Philemon").osis(), "Gen.2");
		assert.equal(p.parse("Genesis-Philemon 2").osis(), "Phlm.1.2");
		assert.equal(p.parse("Luke-Acts").osis(), "");
		assert.deepEqual(p.parse("Gen-Exodus 2 (NIV)").osis_and_indices(), [
			{
				osis: "Exod.2",
				translations: ["NIV"],
				indices: [4, 18]
			}
		]);
		assert.deepEqual(p.parse("Gen 2-Exodus (NIV)").osis_and_indices(), [
			{
				osis: "Gen.2",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
	});
	it("should handle book ranges with an `include` `book_sequence_strategy` and an `include` `book_range_strategy`", () => {
		p.options.book_alone_strategy = "full";
		p.options.book_sequence_strategy = "include";
		p.options.book_range_strategy = "include";
		assert.equal(p.parse("Gen-Jeremiah").osis(), "Gen-Jer");
		assert.deepEqual(p.parse("Genesis 1-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen-Jer",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 2-Jeremiah").osis_and_indices(), [
			{
				osis: "Gen.2-Jer.52",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.equal(p.parse("Jeremiah-Isaiah").osis(), "Jer,Isa");
		assert.deepEqual(p.parse("Genesis-Philemon").osis_and_indices(), [
			{
				osis: "Gen-Phlm",
				translations: [""],
				indices: [0, 16]
			}
		]);
		assert.equal(p.parse("Genesis-Philemon 1").osis(), "Gen-Phlm");
		assert.equal(p.parse("Genesis 1-Genesis").osis(), "Gen");
		assert.deepEqual(p.parse("Genesis 2-Genesis").osis_and_indices(), [
			{
				osis: "Gen.2-Gen.50",
				translations: [""],
				indices: [0, 17]
			}
		]);
		assert.equal(p.parse("Genesis 2-Philemon").osis(), "Gen.2-Phlm.1");
		assert.equal(p.parse("Genesis-Philemon 2").osis(), "Gen.1.1-Phlm.1.2");
		assert.equal(p.parse("Luke-Acts").osis(), "Luke-Acts");
		assert.deepEqual(p.parse("Gen-Exodus 2 (NIV)").osis_and_indices(), [
			{
				osis: "Gen.1-Exod.2",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Gen 2-Exodus (NIV)").osis_and_indices(), [
			{
				osis: "Gen.2-Exod.40",
				translations: ["NIV"],
				indices: [0, 18]
			}
		]);
	});
	it("should handle sequences", () => {
		assert.deepEqual(p.parse("Genesis 1, 2, 3, 4").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.4",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-3, Jer 2").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3,Jer.2",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-3, Philemon 1").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3,Phlm",
				translations: [""],
				indices: [0, 23]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-3, Philemon 1-2").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3,Phlm.1.1-Phlm.1.2",
				translations: [""],
				indices: [0, 25]
			}
		]);
		assert.equal(p.parse("Matt 5:2 John 2").osis(), "Matt.5.2,John.2");
	});
	it("should handle a `separate` `sequence_combination_strategy`", () => {
		p.options.sequence_combination_strategy = "separate";
		assert.deepEqual(p.parse("Genesis 1-3, Jer 2").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3",
				translations: [""],
				indices: [0, 11]
			}, {
				osis: "Jer.2",
				translations: [""],
				indices: [13, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-3, Jer 2 skip Phlm 3,4").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3",
				translations: [""],
				indices: [0, 11]
			}, {
				osis: "Jer.2",
				translations: [""],
				indices: [13, 18]
			}, {
				osis: "Phlm.1.3-Phlm.1.4",
				translations: [""],
				indices: [24, 32]
			}
		]);
		assert.deepEqual(p.parse("Eph. 4. Gen, Matt, 6").osis_and_indices(), [
			{
				osis: "Eph.4",
				indices: [0, 6],
				translations: [""]
			}, {
				osis: "Matt.6",
				indices: [13, 20],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Eph. 4. Gen, Matt, 1cor6-7").osis_and_indices(), [
			{
				osis: "Eph.4",
				indices: [0, 6],
				translations: [""]
			}, {
				osis: "1Cor.6-1Cor.7",
				indices: [19, 26],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Eph. 4. Gen, Matt, 1cor, 6-7").osis_and_indices(), [
			{
				osis: "Eph.4",
				indices: [0, 6],
				translations: [""]
			}, {
				osis: "1Cor.6-1Cor.7",
				indices: [19, 28],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt 1: 98, 99, 2, 97, 8 John 3:2").osis_and_indices(), [
			{
				osis: "Matt.1.2",
				indices: [16, 17],
				translations: [""]
			}, {
				osis: "Matt.1.8",
				indices: [23, 24],
				translations: [""]
			}, {
				osis: "John.3.2",
				indices: [25, 33],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Jdg 12:11 break Judges 99,2,KJV").osis_and_indices(), [
			{
				osis: "Judg.12.11",
				indices: [0, 9],
				translations: [""]
			}, {
				osis: "Judg.2",
				indices: [26, 31],
				translations: ["KJV"]
			}
		]);
	});
	it("should handle an `ignore` `book_sequence_strategy`", () => {
		p.options.book_alone_strategy = "ignore";
		p.options.book_sequence_strategy = "ignore";
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2.").osis_and_indices(), [
			{
				osis: "Isa.23.10,Isa.1.2",
				translations: [""],
				indices: [8, 37]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa.23.10,Isa.1.2",
				translations: [""],
				indices: [8, 37]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Genesis Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa.23.10,Isa.1.2",
				translations: [""],
				indices: [8, 40]
			}
		]);
		assert.deepEqual(p.parse("Genesis, Exodus").osis_and_indices(), []);
		assert.deepEqual(p.parse("Isaiah 41:10 is my").osis_and_indices(), [
			{
				osis: "Isa.41.10",
				indices: [0, 12],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Isaiah 41:10 ha ha ha").osis_and_indices(), [
			{
				osis: "Isa.41.10",
				indices: [0, 12],
				translations: [""]
			}
		]);
	});
	it("should handle an `include` `book_sequence_strategy` with a `first_chapter` book_alone_strategy`", () => {
		p.options.book_alone_strategy = "first_chapter";
		p.options.book_sequence_strategy = "include";
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2.").osis_and_indices(), [
			{
				osis: "Isa.1,Isa.23.10,Isa.1.2",
				translations: [""],
				indices: [5, 37]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa.1,Isa.23.10,Isa.1.2,Isa.1",
				translations: [""],
				indices: [5, 40]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Genesis Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa.1,Isa.23.10,Gen.1,Isa.1.2,Isa.1",
				translations: [""],
				indices: [5, 43]
			}
		]);
		assert.deepEqual(p.parse("Genesis, Exodus").osis_and_indices(), [
			{
				osis: "Gen.1,Exod.1",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Isaiah 41:10 is my").osis_and_indices(), [
			{
				osis: "Isa.41.10,Isa.1",
				indices: [0, 15],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Isaiah 41:10 ha ha ha").osis_and_indices(), [
			{
				osis: "Isa.41.10,Hab.1,Hab.1,Hab.1",
				indices: [0, 21],
				translations: [""]
			}
		]);
	});
	it("should handle an `include` `book_sequence_strategy` with a `full` book_alone_strategy`", () => {
		p.options.book_alone_strategy = "full";
		p.options.book_sequence_strategy = "include";
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2.").osis_and_indices(), [
			{
				osis: "Isa,Isa.23.10,Isa.1.2",
				translations: [""],
				indices: [5, 37]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Also Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa,Isa.23.10,Isa.1.2,Isa",
				translations: [""],
				indices: [5, 40]
			}
		]);
		assert.deepEqual(p.parse("This is Isaiah 23:10. Genesis Isaiah 1:2 is good.").osis_and_indices(), [
			{
				osis: "Isa,Isa.23.10,Gen,Isa.1.2,Isa",
				translations: [""],
				indices: [5, 43]
			}
		]);
		assert.deepEqual(p.parse("Genesis, Exodus").osis_and_indices(), [
			{
				osis: "Gen-Exod",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Isaiah 41:10 is my").osis_and_indices(), [
			{
				osis: "Isa.41.10,Isa",
				indices: [0, 15],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Isaiah 41:10 ha ha ha").osis_and_indices(), [
			{
				osis: "Isa.41.10,Hab,Hab,Hab",
				indices: [0, 21],
				translations: [""]
			}
		]);
	});
	it("should handle `case_sensitive` correctly with `include_apocrypha: true`", () => {
		p.include_apocrypha(false);
		assert.equal(p.parse("Tobit 1").osis(), "");
		assert.equal(p.parse("sus 1").osis(), "");
		p.set_options({
			case_sensitive: "books"
		});
		p.include_apocrypha(true);
		assert.equal(p.parse("Tobit 1").osis(), "Tob.1");
		assert.equal(p.parse("sus 1").osis(), "");
		p.set_options({
			case_sensitive: "none"
		});
		assert.equal(p.parse("Tobit 1").osis(), "Tob.1");
		assert.equal(p.parse("sus 1").osis(), "Sus");
	});
	it("should handle cbs", () => {
		assert.deepEqual(p.parse("Chapter 1 of Genesis").osis_and_indices(), [
			{
				osis: "Gen.1",
				indices: [0, 20],
				translations: [""]
			}
		]);
		assert.equal(p.parse("Chapter 1 of Genesis 15").osis(), "Gen.1,Gen.15");
		assert.equal(p.parse("Chapter 1 of Genesis verse 16").osis(), "Gen.1.16");
		assert.equal(p.parse("Chapter 1 of Genesis, verse 17").osis(), "Gen.1.17");
		assert.equal(p.parse("Chapter 1 of Genesis, verses 18-19").osis(), "Gen.1.18-Gen.1.19");
		assert.equal(p.parse("Chapter 1 of Genesis, verses 18-19:4").osis(), "Gen.1.18-Gen.19.4");
		assert.equal(p.parse("Genesis chapter 3 of Mark").osis(), "Gen.3");
		assert.equal(p.parse("1st ch. of Mark").osis(), "Mark.1");
		assert.equal(p.parse("20nd ch. of the book of Luke").osis(), "Luke.20");
		assert.equal(p.parse("119th chapter of the book of Psalms verses 23-25").osis(), "Ps.119.23-Ps.119.25");
		assert.equal(p.parse("119 th ch. of the book of Psalms").osis(), "");
		assert.equal(p.parse("4th chapter of Galatians, 1-6 ").osis(), "Gal.4,Gal");
	});
	it("should handle cb ranges", () => {
		assert.deepEqual(p.parse("Chapters 1-3 of Genesis").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3",
				indices: [0, 23],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Chapters 1-4 of Genesis 15").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.4,Gen.15",
				indices: [0, 26],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Chs. 1 to 5 of Genesis verse 16").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.5,Gen.5.16",
				indices: [0, 31],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Ch. 1 through 6 of Genesis, verse 17").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.6,Gen.6.17",
				indices: [0, 36],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Chapters 1-7 of Genesis, vv. 18-19").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.7,Gen.7.18-Gen.7.19",
				indices: [0, 34],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Chapters 1-8 of Genesis, verses 18-19:4").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.8,Gen.8.18-Gen.19.4",
				indices: [0, 39],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Genesis chapters 3-4 of Mark").osis_and_indices(), [
			{
				osis: "Gen.3-Gen.4",
				indices: [0, 20],
				translations: [""]
			}
		]);
	});
	it("should handle c_psalms (\"23rd Psalm\")", () => {
		assert.deepEqual(p.parse("23rd Psalm").osis_and_indices(), [
			{
				osis: "Ps.23",
				indices: [0, 10],
				translations: [""]
			}
		]);
		assert.equal(p.parse("150th Psalm").osis(), "Ps.150");
		assert.equal(p.parse("1stPsalm").osis(), "Ps.1");
		assert.equal(p.parse("11th Psalm").osis(), "Ps.11");
		assert.equal(p.parse("11st Psalm").osis(), "");
		assert.equal(p.parse("101th Psalm").osis(), "");
		assert.equal(p.parse("101st Psalm").osis(), "Ps.101");
		assert.equal(p.parse("111th Psalm").osis(), "Ps.111");
		assert.equal(p.parse("111st Psalm").osis(), "");
		assert.equal(p.parse("121st Psalm").osis(), "Ps.121");
		assert.equal(p.parse("122st Psalm").osis(), "");
		assert.equal(p.parse("122th Psalm").osis(), "");
		assert.equal(p.parse("113st Psalm").osis(), "");
		assert.equal(p.parse("113rd Psalm").osis(), "");
		assert.equal(p.parse("113th Psalm").osis(), "Ps.113");
		assert.equal(p.parse("103th Psalm").osis(), "");
		assert.equal(p.parse("103rd Psalm").osis(), "Ps.103");
		assert.equal(p.parse("122 nd Psalm").osis(), "Ps.122");
		assert.equal(p.parse("23rd Psalm, 122 nd Psalm").osis(), "Ps.23,Ps.122");
		assert.equal(p.parse("23rd Psalm, 2 122 nd Psalm").osis(), "Ps.23,Ps.2,Ps.122");
		assert.equal(p.parse("23rd Psalm vv.3-4, 1st Psalm v3").osis(), "Ps.23.3-Ps.23.4,Ps.1.3");
		assert.equal(p.parse("23rd Psalm vv.3-4, 1st Psalmverse 3").osis(), "Ps.23.3-Ps.23.4");
		assert.equal(p.parse("23rd Psalm, verse 6").osis(), "Ps.23.6");
		assert.equal(p.parse("23rd Psalm, verses 2-3").osis(), "Ps.23.2-Ps.23.3");
		assert.equal(p.parse("23rd Psalm, verses 2 and 4").osis(), "Ps.23.2,Ps.23.4");
	});
	it("should handle translation sequences", () => {
		p.parse("Genesis 5 (NIV, ESV, KJV, NIRV, NAS)");
		assert.equal(p.entities.length, 2);
		assert.equal(p.entities[0].passages[0].translations.length, 5);
		assert.deepEqual(p.osis_and_translations(), [["Gen.5", "NIV,ESV,KJV,NIRV,NASB"]]);
		p.parse("Jer 1 NIV, Genesis 50, TNIV, Ge 6");
		assert.equal(p.entities.length, 5);
		assert.equal(p.entities[0].passages[0].translations[0].osis, "NIV");
		assert.equal(p.entities[2].passages[0].translations[0].osis, "TNIV");
		assert.equal(p.entities[4].passages[0].translations, undefined);
		assert.deepEqual(p.osis_and_translations(), [["Jer.1", "NIV"], ["Gen.50", "TNIV"], ["Gen.6", ""]]);
		assert.deepEqual(p.parse("Matt 1 ESV 2-3 NIV").osis_and_translations(), [["Matt.1", "ESV"], ["Matt.2-Matt.3", "NIV"]]);
		p.set_options({
			book_alone_strategy: "full"
		});
		assert.deepEqual(p.parse("Rom amp A 2 amp 3").parsed_entities(), [
			{
				osis: "Rom",
				indices: [0, 7],
				translations: ["AMP"],
				entity_id: 0,
				entities: [
					{
						osis: "Rom",
						type: "b",
						indices: [0, 3],
						translations: ["AMP"],
						start: {
							b: "Rom",
							c: 1,
							v: 1
						},
						end: {
							b: "Rom",
							c: 16,
							v: 27
						},
						enclosed_indices: undefined,
						entity_id: 0,
						entities: [
							{
								start: {
									b: "Rom",
									c: 1,
									v: 1
								},
								end: {
									b: "Rom",
									c: 16,
									v: 27
								},
								valid: {
									valid: true,
									messages: {}
								},
								translations: [
									{
										translation: "amp",
										system: "default",
										osis: "AMP"
									}
								],
								type: "b",
								absolute_indices: [0, 3]
							}
						]
					}
				]
			}
		]);
		/*		assert.deepEqual(p.parse("Matthew 3:1 NIV 12 7:1").osis_and_indices(), [
			{
				osis: "Matt.3.1",
				translations: ["NIV"],
				indices: [0, 15]
			}, {
				osis: "Matt.3.12",
				translations: [""],
				indices: [16, 18]
			}, {
				osis: "Matt.7.1",
				translations: [""],
				indices: [19, 22]
			}
		]);
*/	});
	it("should handle translations preceded by various bcv types", () => {
		p.set_options({
			book_alone_strategy: "full",
			book_range_strategy: "include"
		});
		assert.deepEqual(p.parse("Psalm 3:title (ESV)").osis_and_indices(), [
			{
				osis: "Ps.3.1",
				translations: ["ESV"],
				indices: [0, 19]
			}
		]);
		assert.deepEqual(p.parse("1-2 John (ESV)").osis_and_indices(), [
			{
				osis: "1John-2John",
				translations: ["ESV"],
				indices: [0, 14]
			}
		]);
		assert.deepEqual(p.parse("23rd Psalm (ESV)").osis_and_indices(), [
			{
				osis: "Ps.23",
				translations: ["ESV"],
				indices: [0, 16]
			}
		]);
		assert.deepEqual(p.parse("23rd Psalm ESV").osis_and_indices(), [
			{
				osis: "Ps.23",
				translations: ["ESV"],
				indices: [0, 14]
			}
		]);
		assert.deepEqual(p.parse("1-2 Thess (NASB, TNIV )3").osis_and_indices(), [
			{
				osis: "1Thess-2Thess",
				translations: ["NASB", "TNIV"],
				indices: [0, 23]
			}, {
				osis: "2Thess.3",
				translations: [""],
				indices: [23, 24]
			}
		]);
		assert.deepEqual(p.parse("1-2 Thess (NASB, TNIV )43").osis_and_indices(), [
			{
				osis: "1Thess-2Thess",
				translations: ["NASB", "TNIV"],
				indices: [0, 23]
			}
		]);
	});
	it("should check ends before start", () => {
		p.reset();
		const psg = p.passage;
		assert.equal(psg.range_get_new_end_value({
			"c": 105
		}, {
			"c": 6
		}, {
			messages: {}
		}, "c"), 106);
		assert.equal(psg.range_get_new_end_value({
			"c": 105
		}, {
			"c": 106
		}, {
			messages: {}
		}, "c"), 0);
		assert.equal(psg.range_get_new_end_value({
			"c": 110
		}, {
			"c": 11
		}, {
			messages: {}
		}, "c"), 111);
		assert.equal(psg.range_get_new_end_value({
			"c": 110
		}, {
			"c": 20
		}, {
			messages: {}
		}, "c"), 120);
		assert.equal(psg.range_get_new_end_value({
			"c": 111
		}, {
			"c": 10
		}, {
			messages: {}
		}, "c"), 0);
		assert.equal(psg.range_get_new_end_value({
			"c": 111
		}, {
			"c": 2
		}, {
			messages: {}
		}, "c"), 112);
		assert.equal(psg.range_get_new_end_value({
			"c": 111
		}, {
			"c": 0
		}, {
			messages: {}
		}, "c"), 0);
		assert.equal(psg.range_get_new_end_value({
			"c": 11
		}, {
			"c": 4
		}, {
			messages: {}
		}, "c"), 14);
		assert.equal(psg.range_get_new_end_value({
			"c": 3
		}, {
			"c": 2
		}, {
			messages: {}
		}, "c"), 0);
		assert.equal(psg.range_get_new_end_value({
			"c": 100
		}, {
			"c": 9
		}, {
			messages: {}
		}, "c"), 109);
		assert.equal(psg.range_get_new_end_value({
			"c": 100
		}, {
			"c": 19
		}, {
			messages: {}
		}, "c"), 119);
		assert.equal(psg.range_get_new_end_value({
			"c": 102
		}, {
			"c": 24
		}, {
			messages: {}
		}, "c"), 124);
		assert.equal(psg.range_get_new_end_value({
			"c": 105
		}, {
			"c": 104
		}, {
			messages: {}
		}, "c"), 0);
	});
	it("should handle ends before starts (ints)", () => {
		assert.equal(p.parse("Ps 121, 22").osis_and_indices()[0].osis, "Ps.121,Ps.22");
		assert.equal(p.parse("Ps 121-22").osis_and_indices()[0].osis, "Ps.121-Ps.122");
		assert.equal(p.parse("Ps 121-2").osis_and_indices()[0].osis, "Ps.121-Ps.122");
		assert.equal(p.parse("Psalm 121-Gen 2").osis_and_indices()[0].osis, "Ps.121,Gen.2");
		assert.equal(p.parse("genisis 50-49").osis_and_indices()[0].osis, "Gen.50,Gen.49");
		assert.equal(p.parse("Gen 28-9").osis_and_indices()[0].osis, "Gen.28-Gen.29");
		assert.equal(p.parse("Gen 28:1-51:100").osis_and_indices()[0].osis, "Gen.28-Gen.50");
		assert.equal(p.parse("Gen 28:1-51:1").osis_and_indices()[0].osis, "Gen.28-Gen.50");
		assert.equal(p.parse("Gen 28-0").osis_and_indices()[0].osis, "Gen.28");
		assert.equal(p.parse("Gen 1:16-7").osis_and_indices()[0].osis, "Gen.1.16-Gen.1.17");
		assert.equal(p.parse("ps119 170-1").osis_and_indices()[0].osis, "Ps.119.170-Ps.119.171");
		assert.equal(p.parse("phlm 1:12-3").osis_and_indices()[0].osis, "Phlm.1.12-Phlm.1.13");
		assert.equal(p.parse("phlm 12-3").osis_and_indices()[0].osis, "Phlm.1.12-Phlm.1.13");
	});
	it("should handle ends before starts (cvs)", () => {
		assert.equal(p.parse("Ps 121-22:4").osis_and_indices()[0].osis, "Ps.121.1-Ps.122.4");
		assert.equal(p.parse("Ps 121-6:4").osis_and_indices()[0].osis, "Ps.121.1-Ps.126.4");
		assert.equal(p.parse("Ps 121-36:4").osis_and_indices()[0].osis, "Ps.121.1-Ps.136.4");
		assert.equal(p.parse("Ps 21-0:4").osis_and_indices()[0].osis, "Ps.21");
		assert.equal(p.parse("Proverbs 31:30-31:1").osis(), "Prov.31.30,Prov.31.1");
		assert.equal(p.parse("Proverbs 31:30-1:1").osis(), "Prov.31.30,Prov.1.1");
		assert.equal(p.parse("Proverbs 31:30-30:1").osis(), "Prov.31.30,Prov.30.1");
		assert.equal(p.parse("Ps 21:2-1:4").osis_and_indices()[0].osis, "Ps.21.2,Ps.1.4");
		assert.equal(p.parse("Ps 21:6-1:4").osis_and_indices()[0].osis, "Ps.21.6,Ps.1.4");
		assert.equal(p.parse("Ps 22:6-1:4").osis_and_indices()[0].osis, "Ps.22.6,Ps.1.4");
		assert.equal(p.parse("Ps 21:6-2:4").osis_and_indices()[0].osis, "Ps.21.6-Ps.22.4");
		assert.equal(p.parse("Ps 21:6-19:4,3:5").osis_and_indices()[0].osis, "Ps.21.6,Ps.19.4,Ps.3.5");
	});
	it("should handle ends before starts (verses)", () => {
		assert.equal(p.parse("Ps 119:125-24a").osis_and_indices()[0].osis, "Ps.119.125,Ps.119.24");
		assert.equal(p.parse("Ps 119:125-4a").osis_and_indices()[0].osis, "Ps.119.125,Ps.119.4");
		assert.equal(p.parse("Ps 119:125-26a").osis_and_indices()[0].osis, "Ps.119.125-Ps.119.126");
		assert.equal(p.parse("Ps 119:125-6a").osis_and_indices()[0].osis, "Ps.119.125-Ps.119.126");
		assert.equal(p.parse("Ps 119:16-4a").osis_and_indices()[0].osis, "Ps.119.16,Ps.119.4");
		assert.equal(p.parse("Ps 119:16-7a").osis_and_indices()[0].osis, "Ps.119.16-Ps.119.17");
		assert.equal(p.parse("Ps 119:6-4a,3:5").osis_and_indices()[0].osis, "Ps.119.6,Ps.119.4,Ps.3.5");
		assert.equal(p.parse("Ps 119:6-7a,3:5").osis_and_indices()[0].osis, "Ps.119.6-Ps.119.7,Ps.3.5");
	});
	it("should handle ffs", () => {
		assert.deepEqual(p.parse("Gen5ff").osis_and_indices(), [
			{
				osis: "Gen.5-Gen.50",
				translations: [""],
				indices: [0, 6]
			}
		]);
		assert.deepEqual(p.parse("Gen 6ff").osis_and_indices(), [
			{
				osis: "Gen.6-Gen.50",
				translations: [""],
				indices: [0, 7]
			}
		]);
		assert.equal(p.parse("Ps 121ff").osis_and_indices()[0].osis, "Ps.121-Ps.150");
		assert.equal(p.parse("Ps 121:1ff .").osis_and_indices()[0].osis, "Ps.121");
		assert.equal(p.parse("Ps 121:2f.").osis_and_indices()[0].osis, "Ps.121.2-Ps.121.8");
		assert.equal(p.parse("ge 1 ff").osis_and_indices()[0].osis, "Gen");
		assert.equal(p.parse("Phm 1ff").osis_and_indices()[0].osis, "Phlm");
		assert.equal(p.parse("Phm 1:1ff").osis_and_indices()[0].osis, "Phlm");
		assert.equal(p.parse("Phm 1:2ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25");
		assert.equal(p.parse("Phm 2ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25");
		assert.equal(p.parse("Phm v. 3ff").osis_and_indices()[0].osis, "Phlm.1.3-Phlm.1.25");
		assert.deepEqual(p.parse("ge 50f").osis_and_indices()[0], {
			osis: "Gen.50",
			indices: [0, 6],
			translations: [""]
		});
		assert.deepEqual(p.parse("ge 50:60ff").osis_and_indices()[0], void 0);
		assert.equal(p.parse("Ps 121-2ff").osis_and_indices()[0].osis, "Ps.121-Ps.150");
		assert.equal(p.parse("Ps 121-122:3ff").osis_and_indices()[0].osis, "Ps.121-Ps.122");
		assert.equal(p.parse("Phm 1-4ff").osis_and_indices()[0].osis, "Phlm");
		assert.equal(p.parse("Phm 1:1-4 ff").osis_and_indices()[0].osis, "Phlm");
		assert.equal(p.parse("Phm 1:2-4ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25");
		assert.equal(p.parse("Phm 2-4ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25");
		assert.deepEqual(p.parse("ge 50-50f").osis_and_indices()[0], {
			osis: "Gen.50",
			indices: [0, 9],
			translations: [""]
		});
		assert.equal(p.parse("Ps 121ff-2ff").osis_and_indices()[0].osis, "Ps.121-Ps.150,Ps.2-Ps.150");
		assert.equal(p.parse("Ps 121ff-122:3ff").osis_and_indices()[0].osis, "Ps.121-Ps.150,Ps.122.3-Ps.122.9");
		assert.equal(p.parse("Phm 1ff-4ff").osis_and_indices()[0].osis, "Phlm,Phlm.1.4-Phlm.1.25");
		assert.equal(p.parse("Phm 1:1ff-4ff").osis_and_indices()[0].osis, "Phlm,Phlm.1.4-Phlm.1.25");
		assert.equal(p.parse("Phm 1:2ff-4ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25,Phlm.1.4-Phlm.1.25");
		assert.equal(p.parse("Phm 2ff-4ff").osis_and_indices()[0].osis, "Phlm.1.2-Phlm.1.25,Phlm.1.4-Phlm.1.25");
		assert.deepEqual(p.parse("ge 50f-50f").osis_and_indices()[0], {
			osis: "Gen.50,Gen.50",
			indices: [0, 10],
			translations: [""]
		});
		assert.deepEqual(p.parse("ge 50:1 forever").osis_and_indices()[0], {
			osis: "Gen.50.1",
			indices: [0, 7],
			translations: [""]
		});
		assert.deepEqual(p.parse("ge 50:1 fa").osis_and_indices()[0], {
			osis: "Gen.50.1",
			indices: [0, 7],
			translations: [""]
		});
		assert.deepEqual(p.parse("so f").osis_and_indices(), []);
		assert.deepEqual(p.parse("and 1 COR 11: 5 FF.").osis_and_indices(), [
			{
				osis: "1Cor.11.5-1Cor.11.34",
				indices: [4, 19],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("and 1 COR 11: 5 FF").osis_and_indices(), [
			{
				osis: "1Cor.11.5-1Cor.11.34",
				indices: [4, 18],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Eccl 10:2-99ff").osis_and_indices(), [
			{
				osis: "Eccl.10.2-Eccl.10.20",
				indices: [0, 14],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Eccl 10:21ff").osis_and_indices(), []);
	});
	it("should handle zeroes as errors", () => {
		p.options.zero_chapter_strategy = "error";
		p.options.zero_verse_strategy = "error";
		assert.equal(p.parse("Hosea 2:0").osis(), "");
		assert.equal(p.parse("Hosea 0:2").osis(), "");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2");
		assert.equal(p.parse("Phlm 0:2").osis(), "");
		assert.equal(p.parse("Phlm 0").osis(), "");
		assert.equal(p.parse("Phlm 0-0").osis(), "");
	});
	it("should handle zeroes as chapter upgrades", () => {
		p.options.zero_chapter_strategy = "upgrade";
		assert.equal(p.parse("Hosea 2:0").osis(), "");
		assert.equal(p.parse("Hosea 0:2").osis(), "Hos.1.2");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2,Hos.1");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2,Hos.1");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2");
		assert.equal(p.parse("Phlm 0:2").osis(), "Phlm.1.2");
		assert.equal(p.parse("Phlm 0").osis(), "Phlm");
		assert.equal(p.parse("Phlm 0-0").osis(), "Phlm");
	});
	it("should handle zeroes as verse upgrades", () => {
		p.set_options({
			zero_verse_strategy: "upgrade"
		});
		assert.equal(p.parse("Hosea 2:0").osis(), "Hos.2.1");
		assert.equal(p.parse("Hosea 0:2").osis(), "");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2-Hos.3.1");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "Hos.2.1-Hos.3.1");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2.1");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2,Hos.2.1");
		assert.equal(p.parse("Phlm 0:2").osis(), "");
		assert.equal(p.parse("Phlm 0").osis(), "Phlm.1.1");
		assert.equal(p.parse("Phlm 0-0").osis(), "Phlm.1.1");
		assert.equal(p.parse("Ps 20:1-0:4").osis(), "Ps.20.1");
	});
	it("should handle zeroes as allowed verses", () => {
		p.set_options({
			zero_verse_strategy: "allow"
		});
		assert.equal(p.parse("Hosea 2:0").osis(), "Hos.2.0");
		assert.equal(p.parse("Hosea 0:2").osis(), "");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2-Hos.3.0");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "Hos.2.0-Hos.3.0");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2.0");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2,Hos.2.0");
		assert.equal(p.parse("Phlm 0:2").osis(), "");
		assert.equal(p.parse("Phlm 0").osis(), "Phlm.1.0");
		assert.equal(p.parse("Phlm 0-0").osis(), "Phlm.1.0");
		assert.equal(p.parse("Ps 20:1-0:4").osis(), "Ps.20.1");
	});
	it("should handle zeroes as both upgrades", () => {
		p.options.zero_chapter_strategy = "upgrade";
		p.options.zero_verse_strategy = "upgrade";
		assert.equal(p.parse("Hosea 2:0").osis(), "Hos.2.1");
		assert.equal(p.parse("Hosea 0:2").osis(), "Hos.1.2");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2-Hos.3.1");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "Hos.2.1-Hos.3.1");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2,Hos.1");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2.1");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2,Hos.2.1");
		assert.equal(p.parse("Phlm 0:2").osis(), "Phlm.1.2");
		assert.equal(p.parse("Phlm 0").osis(), "Phlm");
		assert.equal(p.parse("Phlm 0-0").osis(), "Phlm");
		assert.equal(p.parse("Ps 20:1-0:4").osis(), "Ps.20.1,Ps.1.4");
		assert.equal(p.parse("John 1:10-0").osis(), "John.1.10,John.1.1");
	});
	it("should handle zeroes as chapter upgrade and allowed verse", () => {
		p.options.zero_chapter_strategy = "upgrade";
		p.options.zero_verse_strategy = "allow";
		assert.equal(p.parse("Hosea 2:0").osis(), "Hos.2.0");
		assert.equal(p.parse("Hosea 0:2").osis(), "Hos.1.2");
		assert.equal(p.parse("Hosea 2:2-3:0").osis(), "Hos.2.2-Hos.3.0");
		assert.equal(p.parse("Hosea 2:0-3:0").osis(), "Hos.2.0-Hos.3.0");
		assert.equal(p.parse("Hosea 2, 0").osis(), "Hos.2,Hos.1");
		assert.equal(p.parse("Hosea 2-0").osis(), "Hos.2.0");
		assert.equal(p.parse("Hosea 2:2, 0").osis(), "Hos.2.2,Hos.2.0");
		assert.equal(p.parse("Phlm 0:2").osis(), "Phlm.1.2");
		assert.equal(p.parse("Phlm 0").osis(), "Phlm");
		assert.equal(p.parse("Phlm 0-0").osis(), "Phlm");
		assert.equal(p.parse("Ps 20:1-0:4").osis(), "Ps.20.1,Ps.1.4");
	});
	it("should handle a `delete` `captive_end_digits_strategy`", () => {
		p.options.book_alone_strategy = "ignore";
		p.options.captive_end_digits_strategy = "delete";
		assert.equal(p.parse("Rev 2").osis(), "Rev.2");
		assert.equal(p.parse("Rev 2a").osis(), "Rev.2");
		assert.equal(p.parse("Rev 2, 3a").osis(), "Rev.2-Rev.3");
		assert.equal(p.parse("Rev 2- 3ab").osis(), "Rev.2");
		assert.equal(p.parse("Rev 2:1 - 3a").osis(), "Rev.2.1-Rev.2.3");
		assert.deepEqual(p.parse("Rev 2:1 - 3 * a").osis_and_indices(), [
			{
				osis: "Rev.2.1-Rev.2.3",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.equal(p.parse("Rev 2:1-3 4a").osis(), "Rev.2.1-Rev.2.4");
		assert.equal(p.parse("Rev 2:1-2Hi").osis(), "Rev.2.1-Rev.2.2");
		assert.equal(p.parse("Rev 2:1-2 3Hi").osis(), "Rev.2.1-Rev.2.2");
		assert.equal(p.parse("Rev 2:1-2 Matt 3Hi").osis(), "Rev.2.1-Rev.2.2");
		assert.equal(p.parse("Rev 2:1-3 NIV 2 for").osis(), "Rev.2.1-Rev.2.3");
		assert.equal(p.parse("Rev 2:1-4 NIV 2 to").osis(), "Rev.2.1-Rev.2.4");
		assert.equal(p.parse("Rev 2:1-4 NIV 2m").osis(), "Rev.2.1-Rev.2.4");
		assert.equal(p.parse("Rev 2:1-3 NIV*2*").osis(), "Rev.2.1-Rev.2.3");
		p.options.book_alone_strategy = "include";
		assert.equal(p.parse("Rev 2:1-2 Matt 3Hi").osis(), "Rev.2.1-Rev.2.2");
	});
	it("should handle an `include` `captive_end_digits_strategy`", () => {
		p.options.captive_end_digits_strategy = "include";
		assert.equal(p.parse("Rev 2").osis(), "Rev.2");
		assert.equal(p.parse("Rev 2a").osis(), "Rev.2");
		assert.equal(p.parse("Rev 2, 3a").osis(), "Rev.2-Rev.3");
		assert.equal(p.parse("Rev 2- 3ab").osis(), "Rev.2-Rev.3");
		assert.equal(p.parse("Rev 2- 3abn").osis(), "Rev.2-Rev.3");
		assert.equal(p.parse("Rev 2:1 - 3a").osis(), "Rev.2.1-Rev.2.3");
		assert.deepEqual(p.parse("Rev 2:1 - 3 * a").osis_and_indices(), [
			{
				osis: "Rev.2.1-Rev.2.3",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.equal(p.parse("Rev 2:1-3 4a").osis(), "Rev.2.1-Rev.2.4");
		assert.equal(p.parse("Rev 2:1-2Hi").osis(), "Rev.2.1-Rev.2.2");
		assert.equal(p.parse("Rev 2:1-3 4Hi").osis(), "Rev.2.1-Rev.2.4");
		assert.equal(p.parse("Rev 2:1-2 Matt 3Hi").osis(), "Rev.2.1-Rev.2.2,Matt.3");
	});
	it("should handle a `verse` `end_range_digits_strategy`", () => {
		p.options.end_range_digits_strategy = "verse";
		assert.equal(p.parse("Jer 33-11").osis(), "Jer.33.11");
		assert.equal(p.parse("Heb 13-15").osis(), "Heb.13.15");
		assert.equal(p.parse("Jer 33-11a").osis(), "Jer.33.11");
		assert.equal(p.parse("Heb 13-15a").osis(), "Heb.13.15");
		assert.equal(p.parse("Gal 5-22a").osis(), "Gal.5.22");
		assert.equal(p.parse("Matt 5- verse 6").osis(), "Matt.5.6");
		assert.equal(p.parse("Phm 7-8").osis(), "Phlm.1.7-Phlm.1.8");
		assert.equal(p.parse("Phm 8-7").osis(), "Phlm.1.8,Phlm.1.7");
		assert.equal(p.parse("Phm 7 to verse 6").osis(), "Phlm.1.7,Phlm.1.6");
		assert.equal(p.parse("Phm 17 to verse 0").osis(), "Phlm.1.17");
		assert.equal(p.parse("Phil 2, verse 3:1").osis(), "Phil.2.1-Phil.3.1");
		assert.equal(p.parse("Phil 2, verse 4:1").osis(), "Phil.2,Phil.4.1");
		assert.equal(p.parse("Phil 2 to verse 3:1").osis(), "Phil.2.1-Phil.3.1");
		assert.equal(p.parse("Phil 2 to verse 1:1").osis(), "Phil.2,Phil.1.1");
	});
	it("should handle a `sequence` `end_range_digits_strategy`", () => {
		p.options.end_range_digits_strategy = "sequence";
		assert.equal(p.parse("Jer 33-11").osis(), "Jer.33,Jer.11");
		assert.equal(p.parse("Heb 13-15").osis(), "Heb.13");
		assert.equal(p.parse("Jer 33-11a").osis(), "Jer.33,Jer.11");
		assert.equal(p.parse("Heb 13-15a").osis(), "Heb.13");
		assert.equal(p.parse("Gal 5-22a").osis(), "Gal.5-Gal.6");
		assert.equal(p.parse("Matt 5- verse 6").osis(), "Matt.5.6");
		assert.equal(p.parse("Phm 8-7").osis(), "Phlm.1.8,Phlm.1.7");
		assert.equal(p.parse("Phm 7 to verse 6").osis(), "Phlm.1.7,Phlm.1.6");
		assert.equal(p.parse("Phm 17 to verse 0").osis(), "Phlm.1.17");
		assert.equal(p.parse("Phil 2, verse 3:1").osis(), "Phil.2.1-Phil.3.1");
		assert.equal(p.parse("Phil 2, verse 4:1").osis(), "Phil.2,Phil.4.1");
		assert.equal(p.parse("Phil 2 to verse 3:1").osis(), "Phil.2.1-Phil.3.1");
		assert.equal(p.parse("Phil 2 to verse 1:1").osis(), "Phil.2,Phil.1.1");
	});
	it("should handle no matches", () => {
		assert.equal(p.parse("Nothing").osis(), "");
	});
	it("should handle `bcv_range` hyphens", () => {
		assert.deepEqual(p.parse("1 John-2-3-4").osis_and_indices(), [
			{
				osis: "1John.2.3-1John.2.4",
				indices: [0, 12],
				translations: [""]
			}
		]);
		assert.equal(p.parse("Matt-5-6-7").osis(), "Matt.5.6-Matt.5.7");
	});
	it("should handle a `combine` `consecutive_combination_strategy`", () => {
		p.set_options({
			consecutive_combination_strategy: "combine"
		});
		assert.deepEqual(p.parse("Genesis 12, 50, NIV, 6 split Matt 4, 5, 6:1-50, ch 8 ESV, MATT 10").osis_and_translations(), [["Gen.12,Gen.50", "NIV"], ["Gen.6", ""], ["Matt.4-Matt.6,Matt.8", "ESV"], ["Matt.10", ""]]);
		assert.equal(p.parse("Rev 2:1, 2, 3 4Hi").osis(), "Rev.2.1-Rev.2.3");
	});
	it("should handle a `separate` `consecutive_combination_strategy`", () => {
		p.set_options({
			consecutive_combination_strategy: "separate",
			book_sequence_strategy: "full"
		});
		assert.deepEqual(p.parse("Genesis 12, 50, NIV, 6 split Matt 4, 5, 6:1-50, ch 8 ESV, MATT 10").osis_and_translations(), [["Gen.12,Gen.50", "NIV"], ["Gen.6", ""], ["Matt.4,Matt.5,Matt.6,Matt.8", "ESV"], ["Matt.10", ""]]);
		assert.equal(p.parse("Philemon verse 11, Philemon verse 12").osis(), "Phlm.1.11,Phlm.1.12");
		assert.deepEqual(p.parse("Genesis 1, 2, 3, 4").osis_and_indices(), [
			{
				osis: "Gen.1,Gen.2,Gen.3,Gen.4",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Genesis 1-3, Jer 2 skip Phlm 3,4").osis_and_indices(), [
			{
				osis: "Gen.1-Gen.3,Jer.2",
				translations: [""],
				indices: [0, 18]
			}, {
				osis: "Phlm.1.3,Phlm.1.4",
				translations: [""],
				indices: [24, 32]
			}
		]);
		assert.deepEqual(p.parse("Genesis, Exodus").osis_and_indices(), [
			{
				osis: "Gen,Exod",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.equal(p.parse("Rev 2:1-3 4a").osis(), "Rev.2.1-Rev.2.3,Rev.2.4");
		assert.equal(p.parse("Rev 2:1, 2, 3 4Hi").osis(), "Rev.2.1,Rev.2.2,Rev.2.3");
		assert.equal(p.parse("Reading and reflecting on Philippians 1 & 2. ").osis(), "Phil.1,Phil.2");
		assert.equal(p.parse("  john 3:16 i memorized it when i was 5.  now i like john 3:16-18..  vs 17 and 18 go with it too. they kinda help/clarify vs 16.").osis(), "John.3.16,John.3.16-John.3.18,John.3.17,John.3.18");
		assert.equal(p.parse("Matt 4:8/9.").osis(), "Matt.4.8,Matt.4.9");
		assert.equal(p.parse("Second Reading - Gen 22:1-2, 9a, 10-13, 15-18 ...   ").osis(), "Gen.22.1-Gen.22.2,Gen.22.9,Gen.22.10-Gen.22.13,Gen.22.15-Gen.22.18");
		assert.equal(p.parse("John 3:16~17").osis(), "John.3.16,John.3.17");
		assert.equal(p.parse("Proverbs 15, Mark 7,8 and 9").osis(), "Prov.15,Mark.7,Mark.8,Mark.9");
		assert.equal(p.parse("-Job 32:21-22-Col 3:25-Deut 10:17-Ja 2:1-4-Lev 19:15-Rom 2:9-11-Acts 10:34-35-Dt 1:17").osis(), "Job.32.21-Job.32.22,Col.3.25,Deut.10.17,Jas.2.1-Jas.2.4,Lev.19.15-Rom.2.9,Rom.2.11,Acts.10.34,Acts.10.35,Deut.1.17");
		assert.equal(p.parse("1John3v21,22; 1John5v14,15").osis(), "1John.3.21,1John.3.22,1John.5.14,1John.5.15");
		assert.equal(p.parse("Deuteronomy 6,7Ecclesiastes 2John 19").osis(), "Deut.6,Deut.7,Eccl");
		assert.equal(p.parse("Jas 1:26,27. Vs 26- bridle.").osis(), "Jas.1.26,Jas.1.27,Jas.1.26");
		assert.equal(p.parse("1 Corinthians 4-7 and 8.").osis(), "1Cor.4-1Cor.7,1Cor.8");
		assert.equal(p.parse("Mark3.4.5.6.7.8.9.10.11").osis(), "Mark.3.4,Mark.5.6,Mark.7.8,Mark.9.10,Mark.9.11");
		assert.equal(p.parse("Deut 28 - v66-67 is a real").osis(), "Deut.28.66-Deut.28.67,Isa");
	});
	it("should handle a `combine` `consecutive_combination_strategy` and a `separate` `sequence_combination_strategy`", () => {
		p.set_options({
			consecutive_combination_strategy: "combine",
			sequence_combination_strategy: "separate"
		});
		assert.equal(p.parse("2 Chronicles 32:32,33").osis(), "2Chr.32.32-2Chr.32.33");
		assert.equal(p.parse("2 Chronicles 31, 32").osis(), "2Chr.31-2Chr.32");
		assert.equal(p.parse("Isa 7:14 (Matt 1:23); 9:1, 2 (Matt 4:15, 16); 22:1").osis(), "Isa.7.14,Matt.1.23,Matt.9.1-Matt.9.2,Matt.4.15-Matt.4.16,Matt.22.1");
	});
	it("should handle a `separate` `consecutive_combination_strategy` and a `combine` `sequence_combination_strategy`", () => {
		p.set_options({
			consecutive_combination_strategy: "separate",
			sequence_combination_strategy: "combine"
		});
		assert.equal(p.parse("2 Chronicles 32:32,33").osis(), "2Chr.32.32,2Chr.32.33");
		assert.equal(p.parse("2 Chronicles 31, 32").osis(), "2Chr.31,2Chr.32");
		assert.equal(p.parse("Isa 7:14 (Matt 1:23); 9:1, 2 (Matt 4:15, 16); 22:1").osis(), "Isa.7.14,Matt.1.23,Matt.9.1,Matt.9.2,Matt.4.15,Matt.4.16,Matt.22.1");
	});
	it("should handle B,C,V as a special case", () => {
		assert.deepEqual(p.parse("Matt, 5, 6").osis_and_indices(), [
			{
				osis: "Matt.5.6",
				indices: [0, 10],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt,5,6, 7, 8").osis_and_indices(), [
			{
				osis: "Matt.5.6-Matt.5.8",
				indices: [0, 14],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt, 5, 6, 9, 10,").osis_and_indices(), [
			{
				osis: "Matt.5.6,Matt.5.9-Matt.5.10",
				indices: [0, 17],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt, 5, 6:1").osis_and_indices(), [
			{
				osis: "Matt.5.1-Matt.6.1",
				indices: [0, 12],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt, 5, 7:1").osis_and_indices(), [
			{
				osis: "Matt.5,Matt.7.1",
				indices: [0, 12],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt, 7:12, 6:3").osis_and_indices(), [
			{
				osis: "Matt.7.12,Matt.6.3",
				indices: [0, 15],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("John Matt, 7,12, 6:3 Mark").osis_and_indices(), [
			{
				osis: "Matt.7.12,Matt.6.3",
				indices: [5, 20],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt, 5").osis_and_indices(), [
			{
				osis: "Matt.5",
				indices: [0, 7],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("John 2-3, Gen, Matt, 5").osis_and_indices(), [
			{
				osis: "John.2-John.3,Matt.5",
				indices: [0, 22],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("John 2-3, Gen, Matt, 5, 6").osis_and_indices(), [
			{
				osis: "John.2-John.3,Matt.5.6",
				indices: [0, 25],
				translations: [""]
			}
		]);
	});
	it("should handle an `include` `invalid_sequence_strategy", () => {
		p.set_options({
			invalid_sequence_strategy: "include"
		});
		assert.deepEqual(p.parse("Gen 99, Ha 2").osis_and_indices(), [
			{
				osis: "Hab.2",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Genesis 51-Jeremiah 6").osis_and_indices(), [
			{
				osis: "Jer.6",
				translations: [""],
				indices: [0, 21]
			}
		]);
		assert.deepEqual(p.parse("Genesis 51, 50").osis_and_indices(), [
			{
				osis: "Gen.50",
				translations: [""],
				indices: [0, 14]
			}
		]);
		assert.deepEqual(p.parse("Mk 2, Genesis 51, 50, 51, 47").osis_and_indices(), [
			{
				osis: "Mark.2,Gen.50,Gen.47",
				translations: [""],
				indices: [0, 28]
			}
		]);
		assert.deepEqual(p.parse("Is 67 Mk 2, Genesis 51, 47, Hebrews 51, 7:1").osis_and_indices(), [
			{
				osis: "Mark.2,Gen.47,Heb.7.1",
				translations: [""],
				indices: [0, 43]
			}
		]);
	});
	it("should handle an `ignore` `invalid_sequence_strategy", () => {
		p.set_options({
			invalid_sequence_strategy: "ignore"
		});
		assert.deepEqual(p.parse("Gen 99, Ha 2").osis_and_indices(), [
			{
				osis: "Hab.2",
				translations: [""],
				indices: [8, 12]
			}
		]);
		assert.deepEqual(p.parse("Genesis 51, 50").osis_and_indices(), [
			{
				osis: "Gen.50",
				translations: [""],
				indices: [0, 14]
			}
		]);
		assert.deepEqual(p.parse("Mk 2, Genesis 51, 50, 51, 47").osis_and_indices(), [
			{
				osis: "Mark.2,Gen.50,Gen.47",
				translations: [""],
				indices: [0, 28]
			}
		]);
		assert.deepEqual(p.parse("Is 67 Mk 2, Genesis 51, 47, Hebrews 51, 7:1").osis_and_indices(), [
			{
				osis: "Mark.2,Gen.47,Heb.7.1",
				translations: [""],
				indices: [6, 43]
			}
		]);
	});
	it("should handle an `include` `invalid_passage_strategy`", () => {
		p.set_options({
			invalid_passage_strategy: "include"
		});
		assert.deepEqual(p.parse("ge 50:60ff").parsed_entities()[0].entities[0].entities[0].valid.messages, {
			start_verse_not_exist: 26
		});
		assert.deepEqual(p.parse("ge 51:1").osis_and_indices(), []);
		assert.deepEqual(p.parse("matt 29-34").osis_and_translations(), []);
		assert.equal(p.parse("heb 0:6").osis(), "");
		assert.deepEqual(p.parse("1 Kings 45, 12:3").osis_and_translations(), [["1Kgs.12.3", ""]]);
		assert.deepEqual(p.parse("ha 67").parsed_entities()[0].entities, [
			{
				osis: "",
				type: "bc",
				indices: [0, 5],
				translations: [""],
				start: {
					b: "Hab",
					c: 67
				},
				end: {
					b: "Hab",
					c: 67
				},
				entity_id: 0,
				enclosed_indices: void 0,
				entities: [
					{
						start: {
							b: "Hab",
							c: 67
						},
						end: {
							b: "Hab",
							c: 67
						},
						valid: {
							valid: false,
							messages: {
								start_chapter_not_exist: 3
							}
						},
						alternates: [
							{
								start: {
									b: "Hag",
									c: 67
								},
								end: {
									b: "Hag",
									c: 67
								},
								valid: {
									valid: false,
									messages: {
										start_chapter_not_exist: 2
									}
								}
							}
						],
						type: "bc",
						absolute_indices: [0, 5]
					}
				]
			}
		]);
	});
	it("should handle `pre_book` ranges", () => {
		p.set_options({
			book_alone_strategy: "full"
		});
		p.set_options({
			book_sequence_strategy: "ignore"
		});
		p.set_options({
			book_range_strategy: "include"
		});
		assert.deepEqual(p.parse("1-2 Sam").osis_and_indices(), [
			{
				osis: "1Sam-2Sam",
				translations: [""],
				indices: [0, 7]
			}
		]);
		assert.deepEqual(p.parse("2-3 John").osis_and_indices(), [
			{
				osis: "2John-3John",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse("First through Third John").osis_and_indices(), [
			{
				osis: "1John-3John",
				translations: [""],
				indices: [0, 24]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam 3").osis_and_indices(), [
			{
				osis: "2Sam.3",
				translations: [""],
				indices: [2, 9]
			}
		]);
		assert.deepEqual(p.parse("Ruth 1-2 Sam").osis_and_indices(), [
			{
				osis: "Ruth-2Sam",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Ruth 1-2 Chr").osis_and_indices(), [
			{
				osis: "Ruth-2Chr",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Joel 1-2 Chr").osis_and_indices(), [
			{
				osis: "Joel.1",
				translations: [""],
				indices: [0, 6]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam, 1-2 Kings, Ruth 3, 1-3 John").osis_and_indices(), [
			{
				osis: "2Sam-2Kgs,Ruth.3,Ruth-3John",
				translations: [""],
				indices: [2, 36]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam, 1-2 Chronicles, Ruth 3, 1-3 John").osis_and_indices(), [
			{
				osis: "2Sam-2Chr,Ruth.3,Ruth-3John",
				translations: [""],
				indices: [2, 41]
			}
		]);
		assert.deepEqual(p.parse("Ez 2. Then 1-3 John (NIV)").osis_and_indices(), [
			{
				osis: "Ezek.2",
				translations: [""],
				indices: [0, 4]
			}, {
				osis: "1John-3John",
				translations: ["NIV"],
				indices: [11, 25]
			}
		]);
		assert.deepEqual(p.parse("1-3 John").osis_and_indices(), [
			{
				osis: "1John-3John",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse("3-3 John").osis_and_indices(), [
			{
				osis: "3John",
				translations: [""],
				indices: [2, 8]
			}
		]);
		assert.deepEqual(p.parse("1 and 3 John").osis_and_indices(), [
			{
				osis: "3John",
				translations: [""],
				indices: [6, 12]
			}
		]);
		assert.deepEqual(p.parse("Mark 2. Then 1-3 John (NIV), Revelation 6").osis_and_indices(), [
			{
				osis: "Mark.2",
				translations: [""],
				indices: [0, 6]
			}, {
				osis: "1John-3John",
				translations: ["NIV"],
				indices: [13, 27]
			}, {
				osis: "Rev.6",
				translations: [""],
				indices: [29, 41]
			}
		]);
		assert.deepEqual(p.parse("Phil 2:4; 1 and 2 Timothy").osis_and_indices(), [
			{
				osis: "Phil.2.4,Phil.2.1",
				translations: [""],
				indices: [0, 11]
			}
		]);
		assert.deepEqual(p.parse("Phil 2:4; 1-2 Timothy").osis_and_indices(), [
			{
				osis: "Phil.2.4,Phil.2-2Tim.4",
				translations: [""],
				indices: [0, 21]
			}
		]);
	});
	it("should handle `pre_book` ranges with an `include` `book_sequence_strategy`", () => {
		p.set_options({
			book_alone_strategy: "full"
		});
		p.set_options({
			book_range_strategy: "include"
		});
		p.set_options({
			book_sequence_strategy: "include"
		});
		assert.deepEqual(p.parse("1-2 Sam").osis_and_indices(), [
			{
				osis: "1Sam-2Sam",
				translations: [""],
				indices: [0, 7]
			}
		]);
		assert.deepEqual(p.parse("Here's 2-3 John").osis_and_indices(), [
			{
				osis: "2John-3John",
				translations: [""],
				indices: [7, 15]
			}
		]);
		assert.deepEqual(p.parse("2-3 John").osis_and_indices(), [
			{
				osis: "2John-3John",
				translations: [""],
				indices: [0, 8]
			}
		]);
		assert.deepEqual(p.parse("First through Third John").osis_and_indices(), [
			{
				osis: "1John-3John",
				translations: [""],
				indices: [0, 24]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam 3").osis_and_indices(), [
			{
				osis: "2Sam.3",
				translations: [""],
				indices: [2, 9]
			}
		]);
		assert.deepEqual(p.parse("Numbers 1-2 Sam").osis_and_indices(), [
			{
				osis: "Num-2Sam",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Ruth 1-2 Sam").osis_and_indices(), [
			{
				osis: "Ruth-2Sam",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Ruth 1-2 Chr").osis_and_indices(), [
			{
				osis: "Ruth-2Chr",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Joel 1-2 Chr").osis_and_indices(), [
			{
				osis: "Joel.1,2Chr",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Ez 2. Then 1-3 John (NIV)").osis_and_indices(), [
			{
				osis: "Ezek.2",
				translations: [""],
				indices: [0, 4]
			}, {
				osis: "1John-3John",
				translations: ["NIV"],
				indices: [11, 25]
			}
		]);
		assert.deepEqual(p.parse("Mark 2. Then 1-3 John (NIV), Revelation 6").osis_and_indices(), [
			{
				osis: "Mark.2",
				translations: [""],
				indices: [0, 6]
			}, {
				osis: "1John-3John",
				translations: ["NIV"],
				indices: [13, 27]
			}, {
				osis: "Rev.6",
				translations: [""],
				indices: [29, 41]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam, 1-2 Kings, Ruth 3, 1-3 John").osis_and_indices(), [
			{
				osis: "2Sam,2Sam-2Kgs,Ruth.3,Ruth-3John",
				translations: [""],
				indices: [2, 36]
			}
		]);
		assert.deepEqual(p.parse("1-2 Sam, 1-2 Chronicles, Ruth 3, 1-3 John").osis_and_indices(), [
			{
				osis: "2Sam,2Sam-2Chr,Ruth.3,Ruth-3John",
				translations: [""],
				indices: [2, 41]
			}
		]);
	});
	it("should handle Psalm titles", () => {
		assert.equal(p.parse("Ps 3:2, ch 119 title, ch23").osis(), "Ps.3.2,Ps.119.1,Ps.23");
		assert.equal(p.parse("Ps 3, Title, 4, 6-7 title").osis(), "Ps.3.1,Ps.3.4,Ps.3.6-Ps.7.1");
		assert.equal(p.parse("Ps 3title4").osis(), "Ps.3.1,Ps.3.4");
		assert.equal(p.parse("Ps 3title-4").osis(), "Ps.3.1-Ps.3.4");
		assert.equal(p.parse("Ps 3title-ch 4").osis(), "Ps.3-Ps.4");
		assert.deepEqual(p.parse("Ps 76 titles").osis_and_indices(), [
			{
				osis: "Ps.76",
				translations: [""],
				indices: [0, 5]
			}
		]);
		assert.deepEqual(p.parse("Ps 76 titles, 4").osis_and_indices(), [
			{
				osis: "Ps.76",
				translations: [""],
				indices: [0, 5]
			}
		]);
		assert.deepEqual(p.parse("Ps 76 titles, 4, 3 John 2").osis_and_indices(), [
			{
				osis: "Ps.76",
				translations: [""],
				indices: [0, 5]
			}, {
				osis: "3John.1.2",
				translations: [""],
				indices: [17, 25]
			}
		]);
		assert.deepEqual(p.parse("Ps 76 titles-3").osis_and_indices(), [
			{
				osis: "Ps.76",
				translations: [""],
				indices: [0, 5]
			}
		]);
		assert.equal(p.parse("Ps 3:TITLE, 4 TITLE, 5: TITLE NIV").osis(), "Ps.3.1,Ps.4.1,Ps.5.1");
		assert.equal(p.parse("Jo 3, title, 4 NIV").osis(), "John.3-John.4");
		assert.deepEqual(p.parse("Jo 3, title, 4, Ps 2, 3title.").osis_and_indices(), [
			{
				osis: "John.3-John.4,Ps.2.1-Ps.3.1",
				translations: [""],
				indices: [0, 28]
			}
		]);
		assert.deepEqual(p.parse("Jo 3, title - 4, Ps 2 title - 3title").osis_and_indices(), [
			{
				osis: "John.3-John.4,Ps.2.1-Ps.3.1",
				translations: [""],
				indices: [0, 36]
			}
		]);
		assert.deepEqual(p.parse("Acts 2:22, 27. Title").osis_and_indices(), [
			{
				osis: "Acts.2.22,Acts.2.27",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("Acts 2:22-27. Title").osis_and_indices(), [
			{
				osis: "Acts.2.22-Acts.2.27",
				translations: [""],
				indices: [0, 12]
			}
		]);
		assert.deepEqual(p.parse("Acts 2:22, ch 27. Title").osis_and_indices(), [
			{
				osis: "Acts.2.22,Acts.27",
				translations: [""],
				indices: [0, 16]
			}
		]);
		assert.deepEqual(p.parse("Philemon 3, 1. Title").osis_and_indices(), [
			{
				osis: "Phlm.1.3,Phlm.1.1",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.equal(p.parse("Ps 1;70:title ").osis(), "Ps.1,Ps.70.1");
		assert.deepEqual(p.parse("2 Timothy 1-10 Title: Encouragement").osis_and_indices(), [
			{
				osis: "2Tim.1.10",
				translations: [""],
				indices: [0, 14]
			}
		]);
		assert.equal(p.parse("Ps 3:title=").osis(), "Ps.3.1");
		assert.equal(p.parse("Ps 3:title and").osis(), "Ps.3.1");
		assert.deepEqual(p.parse("Matt 3:4a title and").osis_and_indices(), [
			{
				osis: "Matt.3.4",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.deepEqual(p.parse("Matt 3:4a and.").osis_and_indices(), [
			{
				osis: "Matt.3.4",
				translations: [""],
				indices: [0, 9]
			}
		]);
		assert.equal(p.parse("1st Thessalonaians 37 title - vs. 722 II Choranthians 141").osis(), "");
		assert.equal(p.parse("Psalms - chapter 128 title MSG").osis(), "Ps.128.1");
		assert.deepEqual(p.parse("John 137 chapts. 153 title NKJV").osis_and_indices(), []);
	});
	it("should handle Psalm titles with `psalm_title_strategy: 0`", () => {
		p.set_options({ psalm_title_strategy: 0 });
		// Psalm verse 0 is the title, so `zero_verse_strategy` doesn't apply to it.
		for (const zero_verse_strategy of ["error", "upgrade", "allow"]) {
			p.set_options({ zero_verse_strategy });
			assert.equal(p.parse("Psalm 3:title").osis(), "Ps.3.0");
			assert.equal(p.parse("Psalm 3:0").osis(), "Ps.3.0");
			assert.equal(p.parse("Ps 3 title").osis(), "Ps.3.0");
			assert.equal(p.parse("Ps 3:title NIV").osis(), "Ps.3.0");
			assert.equal(p.parse("Ps 3:title-4").osis(), "Ps.3.0-Ps.3.4");
			assert.equal(p.parse("Ps 2:5-3:title").osis(), "Ps.2.5-Ps.3.0");
			assert.equal(p.parse("Ps 3:title-4:title").osis(), "Ps.3.0-Ps.4.0");
			assert.equal(p.parse("Ps 3:title, 5").osis(), "Ps.3.0,Ps.3.5");
			assert.equal(p.parse("Ps 3-4:title").osis(), "Ps.3.1-Ps.4.0");
			assert.equal(p.parse("Ps 3, 4 title").osis(), "Ps.3.1-Ps.4.0");
			assert.equal(p.parse("Ps 3, ch 4:title").osis(), "Ps.3.1-Ps.4.0");
			assert.equal(p.parse("Ps 3:2, ch 119 title, ch23").osis(), "Ps.3.2,Ps.119.0,Ps.23");
			assert.equal(p.parse("Ps 3:8, 4:title").osis(), "Ps.3.8-Ps.4.0");
			assert.equal(p.parse("Ps 3:title, 1").osis(), "Ps.3.0-Ps.3.1");
			assert.equal(p.parse("Job 42:17, Ps 1:title").osis(), "Job.42.17-Ps.1.0");
			assert.equal(p.parse("Song 3 title").osis(), "Song.3");
			assert.equal(p.parse("Acts 2:22-27. Title").osis(), "Acts.2.22-Acts.2.27");
		}
		p.set_options({ zero_verse_strategy: "error" });
		assert.deepEqual(p.parse("Ps 3, 4 title").osis_and_indices(), [{ osis: "Ps.3.1-Ps.4.0", translations: [""], indices: [0, 13] }]);
		const [entity] = p.parse("Psalm 3:title").parsed_entities();
		assert.deepEqual(entity.entities[0].start, { b: "Ps", c: 3, v: 0 });
		assert.deepEqual(entity.entities[0].entities[0].valid, { valid: true, messages: {} });
		p.set_options({ consecutive_combination_strategy: "separate" });
		assert.equal(p.parse("Ps 3, 4 title").osis(), "Ps.3,Ps.4.0");
		p.set_options({ consecutive_combination_strategy: "combine" });
		// Zero verses outside Psalms still follow `zero_verse_strategy`, and verse 0 only starts a chapter in Psalms.
		assert.equal(p.parse("Gen 2:0").osis(), "");
		p.set_options({ zero_verse_strategy: "upgrade" });
		assert.equal(p.parse("Gen 2:0").osis(), "Gen.2.1");
		p.set_options({ zero_verse_strategy: "allow" });
		assert.equal(p.parse("Gen 1:31, 2:0").osis(), "Gen.1.31,Gen.2.0");
		// With `psalm_title_strategy: 1`, Psalm verse 0 is an ordinary zero verse again.
		p.set_options({ psalm_title_strategy: 1, zero_verse_strategy: "error" });
		assert.equal(p.parse("Psalm 3:title").osis(), "Ps.3.1");
		assert.equal(p.parse("Psalm 3:0").osis(), "");
		// Only 0 and 1 are accepted, though their string forms are coerced.
		p.set_options({ psalm_title_strategy: "0" });
		assert.equal(p.options.psalm_title_strategy, 0);
		assert.equal(p.parse("Ps 3, 4 title").osis(), "Ps.3.1-Ps.4.0");
		p.set_options({ psalm_title_strategy: "verse_1" });
		assert.equal(p.options.psalm_title_strategy, 0);
		p.set_options({ psalm_title_strategy: 2 });
		assert.equal(p.options.psalm_title_strategy, 0);
		p.set_options({ psalm_title_strategy: "1" });
		assert.equal(p.options.psalm_title_strategy, 1);
	});
	it("should handle parentheses with a `combine` `sequence_combination_strategy`", () => {
		assert.deepEqual(p.parse("Ps 117 (118,119, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.120",
				translations: [""],
				indices: [0, 25]
			}
		]);
		assert.deepEqual(p.parse("Ps 117 (118, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.118,Ps.120",
				translations: [""],
				indices: [0, 21]
			}
		]);
		assert.deepEqual(p.parse("Ps 117 (119, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117,Ps.119-Ps.120",
				translations: [""],
				indices: [0, 21]
			}
		]);
		assert.deepEqual(p.parse("Ps 117(118)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.118",
				translations: [""],
				indices: [0, 11]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, 5 (118:1-2, 4)").osis_and_indices(), [
			{
				osis: "Ps.119.1,Ps.119.5,Ps.118.1-Ps.118.2,Ps.118.4",
				translations: [""],
				indices: [0, 24]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2 )").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2 ), Matt 5:6 (and 7)").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2,Matt.5.6-Matt.5.7",
				translations: [""],
				indices: [0, 33]
			}
		]);
		assert.deepEqual(p.parse("Acts 19:24, 38 (2)").osis_and_indices(), [
			{
				osis: "Acts.19.24,Acts.19.38,Acts.19.2",
				translations: [""],
				indices: [0, 18]
			}
		]);
		assert.deepEqual(p.parse("Hab 1:3 (cf. v. 2 )").osis_and_indices(), [
			{
				osis: "Hab.1.3,Hab.1.2",
				translations: [""],
				indices: [0, 19]
			}
		]);
		assert.deepEqual(p.parse("(Hab 1:3 cf. v. 2)").osis_and_indices(), [
			{
				osis: "Hab.1.3,Hab.1.2",
				translations: [""],
				indices: [1, 17]
			}
		]);
		assert.deepEqual(p.parse("(Hab 1:3 cf. v. 2)(NIV)").osis_and_indices(), [
			{
				osis: "Hab.1.3,Hab.1.2",
				translations: ["NIV"],
				indices: [1, 23]
			}
		]);
		assert.deepEqual(p.parse("Exodus 12:1-4 (5-10) 11-14").osis_and_indices(), [
			{
				osis: "Exod.12.1-Exod.12.14",
				translations: [""],
				indices: [0, 26]
			}
		]);
		assert.deepEqual(p.parse("(Lu 22:32; Rv 3:2) (Jn 17:3) (Jude 3-19)").osis_and_indices(), [
			{
				osis: "Luke.22.32,Rev.3.2",
				translations: [""],
				indices: [1, 17]
			}, {
				osis: "John.17.3",
				translations: [""],
				indices: [20, 27]
			}, {
				osis: "Jude.1.3-Jude.1.19",
				translations: [""],
				indices: [30, 39]
			}
		]);
	});
	it("should handle parentheses with a `separate` `sequence_combination_strategy`", () => {
		p.set_options({
			sequence_combination_strategy: "separate"
		});
		assert.deepEqual(p.parse("Ps 117 (118,119, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.120",
				translations: [""],
				indices: [0, 25]
			}
		]);
		assert.deepEqual(p.parse("Ps 117 (118, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.118",
				translations: [""],
				indices: [0, 11]
			}, {
				osis: "Ps.120",
				translations: [""],
				indices: [17, 20]
			}
		]);
		assert.deepEqual(p.parse("Ps 117 (119, and 120)").osis_and_indices(), [
			{
				osis: "Ps.117",
				translations: [""],
				indices: [0, 6]
			}, {
				osis: "Ps.119-Ps.120",
				translations: [""],
				indices: [8, 20]
			}
		]);
		assert.deepEqual(p.parse("Ps 117(118)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.118",
				translations: [""],
				indices: [0, 11]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, 5 (118:1-2, 4)").osis_and_indices(), [
			{
				osis: "Ps.119.1",
				translations: [""],
				indices: [0, 8]
			}, {
				osis: "Ps.119.5",
				translations: [""],
				indices: [10, 11]
			}, {
				osis: "Ps.118.1-Ps.118.2",
				translations: [""],
				indices: [13, 20]
			}, {
				osis: "Ps.118.4",
				translations: [""],
				indices: [22, 23]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2 )").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2",
				translations: [""],
				indices: [0, 15]
			}
		]);
		assert.deepEqual(p.parse("Acts 19:24, 38 (2)").osis_and_indices(), [
			{
				osis: "Acts.19.24",
				translations: [""],
				indices: [0, 10]
			}, {
				osis: "Acts.19.38",
				translations: [""],
				indices: [12, 14]
			}, {
				osis: "Acts.19.2",
				translations: [""],
				indices: [16, 17]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2 ), Matt 5:6 and 7").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2",
				translations: [""],
				indices: [0, 15]
			}, {
				osis: "Matt.5.6-Matt.5.7",
				translations: [""],
				indices: [17, 31]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2 ), Matt 5:6 (and 7)").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2",
				translations: [""],
				indices: [0, 15]
			}, {
				osis: "Matt.5.6-Matt.5.7",
				translations: [""],
				indices: [17, 33]
			}
		]);
		assert.deepEqual(p.parse("Ps 119:1, ( 2, cf. 6-10 ), Matt 5:6 (and 7)").osis_and_indices(), [
			{
				osis: "Ps.119.1-Ps.119.2",
				translations: [""],
				indices: [0, 13]
			}, {
				osis: "Ps.119.6-Ps.119.10",
				translations: [""],
				indices: [19, 23]
			}, {
				osis: "Matt.5.6-Matt.5.7",
				translations: [""],
				indices: [27, 43]
			}
		]);
		assert.deepEqual(p.parse("Hab 1:3 (cf. v. 2 )").osis_and_indices(), [
			{
				osis: "Hab.1.3",
				translations: [""],
				indices: [0, 7]
			}, {
				osis: "Hab.1.2",
				translations: [""],
				indices: [13, 17]
			}
		]);
		assert.deepEqual(p.parse("Hab 1:3 (cf. v. 2 )(NIV)").osis_and_indices(), [
			{
				osis: "Hab.1.3",
				translations: ["NIV"],
				indices: [0, 7]
			}, {
				osis: "Hab.1.2",
				translations: ["NIV"],
				indices: [13, 24]
			}
		]);
		assert.deepEqual(p.parse("Exodus 12:1-4 (5-10) 11-14").osis_and_indices(), [
			{
				osis: "Exod.12.1-Exod.12.14",
				translations: [""],
				indices: [0, 26]
			}
		]);
		assert.deepEqual(p.parse("(Lu 22:32; Rv 3:2) (Jn 17:3) (Jude 3-19)").osis_and_indices(), [
			{
				osis: "Luke.22.32",
				translations: [""],
				indices: [1, 9]
			}, {
				osis: "Rev.3.2",
				translations: [""],
				indices: [11, 17]
			}, {
				osis: "John.17.3",
				translations: [""],
				indices: [20, 27]
			}, {
				osis: "Jude.1.3-Jude.1.19",
				translations: [""],
				indices: [30, 39]
			}
		]);
	});
	it("should handle nested parentheses with a `combine` `sequence_combination_strategy`", () => {
		assert.deepEqual(p.parse("Ps 117 (118,(119), and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.120",
				translations: [""],
				indices: [0, 27]
			}
		]);
		assert.deepEqual(p.parse("(Hab 2:3 cf. (ch. (2)) (NIV)").osis_and_indices(), [
			{
				osis: "Hab.2.3",
				translations: [""],
				indices: [1, 8]
			}
		]);
		assert.deepEqual(p.parse("(Hab 1:3 cf. (v. ((2)))(NIV)").osis_and_indices(), [
			{
				osis: "Hab.1.3",
				translations: [""],
				indices: [1, 8]
			}
		]);
	});
	it("should handle nested parentheses with a `separate` `sequence_combination_strategy`", () => {
		p.set_options({
			sequence_combination_strategy: "separate"
		});
		assert.deepEqual(p.parse("Ps 117 (118,(119), and 120)").osis_and_indices(), [
			{
				osis: "Ps.117-Ps.120",
				translations: [""],
				indices: [0, 27]
			}
		]);
		assert.deepEqual(p.parse("(Hab 2:3 cf. (ch. (2)) (NIV)").osis_and_indices(), [
			{
				osis: "Hab.2.3",
				translations: [""],
				indices: [1, 8]
			}
		]);
		assert.deepEqual(p.parse("(Hab 1:3 cf. (v. ((2)))(NIV)").osis_and_indices(), [
			{
				osis: "Hab.1.3",
				translations: [""],
				indices: [1, 8]
			}
		]);
	});
	it("should handle parentheses with a lone start book", () => {
		assert.deepEqual(p.parse("Matt (Mark Luke 1:1)").osis_and_indices(), [
			{
				osis: "Luke.1.1",
				indices: [11, 19],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:2) John").osis_and_indices(), [
			{
				osis: "Luke.1.2",
				indices: [11, 19],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:3, John)").osis_and_indices(), [
			{
				osis: "Luke.1.3",
				indices: [11, 19],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:4, John) Acts").osis_and_indices(), [
			{
				osis: "Luke.1.4",
				indices: [11, 19],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:5, John Acts 1)").osis_and_indices(), [
			{
				osis: "Luke.1.5,Acts.1",
				indices: [11, 32],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:6, John Acts 1) Rom").osis_and_indices(), [
			{
				osis: "Luke.1.6,Acts.1",
				indices: [11, 32],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark Luke 1:7, John Acts 1, Rom) 1Cor").osis_and_indices(), [
			{
				osis: "Luke.1.7,Acts.1",
				indices: [11, 32],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark 1:1)").osis_and_indices(), [
			{
				osis: "Mark.1.1",
				indices: [6, 14],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark 1:2) Luke").osis_and_indices(), [
			{
				osis: "Mark.1.2",
				indices: [6, 14],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark 1:3 Luke)").osis_and_indices(), [
			{
				osis: "Mark.1.3",
				indices: [6, 14],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark 1:4 Luke John 1:1)").osis_and_indices(), [
			{
				osis: "Mark.1.4,John.1.1",
				indices: [6, 28],
				translations: [""]
			}
		]);
		assert.deepEqual(p.parse("Matt (Mark 1:5 Luke John 1:1) Acts").osis_and_indices(), [
			{
				osis: "Mark.1.5,John.1.1",
				indices: [6, 28],
				translations: [""]
			}
		]);
	});
	it("should round-trip OSIS references", () => {
		p.set_options({
			osis_compaction_strategy: "bc"
		});
		const books = ["Gen", "Exod", "Lev", "Num", "Deut", "Josh", "Judg", "Ruth", "1Sam", "2Sam", "1Kgs", "2Kgs", "1Chr", "2Chr", "Ezra", "Neh", "Esth", "Job", "Ps", "Prov", "Eccl", "Song", "Isa", "Jer", "Lam", "Ezek", "Dan", "Hos", "Joel", "Amos", "Obad", "Jonah", "Mic", "Nah", "Hab", "Zeph", "Hag", "Zech", "Mal", "Matt", "Mark", "Luke", "John", "Acts", "Rom", "1Cor", "2Cor", "Gal", "Eph", "Phil", "Col", "1Thess", "2Thess", "1Tim", "2Tim", "Titus", "Phlm", "Heb", "Jas", "1Pet", "2Pet", "1John", "2John", "3John", "Jude", "Rev"];
		for (const book of books) {
			const bc = book + ".1";
			const bcv = bc + ".1";
			const bcv_range = bcv + "-" + bc + ".2";
			assert.deepEqual(p.parse(bc).osis(), bc);
			assert.deepEqual(p.parse(bcv).osis(), bcv);
			assert.deepEqual(p.parse(bcv_range).osis(), bcv_range);
		}
	});
	it("should handle books preceded by `\\w`", () => {
		assert.deepEqual(p.parse("1Matt2").osis_and_indices(), []);
		assert.deepEqual(p.parse("1 Matt2").osis_and_indices(), [
			{
				osis: "Matt.2",
				translations: [""],
				indices: [2, 7]
			}
		]);
		assert.deepEqual(p.parse("1Matt2John1").osis_and_indices(), []);
		assert.deepEqual(p.parse("1 Matt2John1").osis_and_indices(), [
			{
				osis: "2John",
				translations: [""],
				indices: [6, 12]
			}
		]);
		assert.deepEqual(p.parse("1 Matt2Phlm3").osis_and_indices(), [
			{
				osis: "Matt.2,Phlm.1.3",
				translations: [""],
				indices: [2, 12]
			}
		]);
		assert.deepEqual(p.parse("1Matt2-4Phlm3").osis_and_indices(), []);
		assert.deepEqual(p.parse("1 Matt2-4John3").osis_and_indices(), [
			{
				osis: "Matt.2-Matt.4,John.3",
				translations: [""],
				indices: [2, 14]
			}
		]);
		assert.deepEqual(p.parse("1John1:2John2").osis_and_indices(), [
			{
				osis: "1John.1.2,John.2",
				translations: [""],
				indices: [0, 13]
			}
		]);
		assert.deepEqual(p.parse("1John21John2").osis_and_indices(), [
			{
				osis: "John.2",
				translations: [""],
				indices: [7, 12]
			}
		]);
	});
	it("should handle alternate names for books", () => {
		assert.equal(p.parse("1 Kingdoms 1:1").osis(), "1Sam.1.1");
		assert.equal(p.parse("2 Kingdoms 1:1").osis(), "2Sam.1.1");
		assert.equal(p.parse("Third Kingdoms 1:1").osis(), "1Kgs.1.1");
		assert.equal(p.parse("4th Kingdoms 1:1").osis(), "2Kgs.1.1");
		assert.equal(p.parse("paralipomenon 1:1").osis(), "1Chr.1.1");
		assert.equal(p.parse("2 Paralipomenon 1:1").osis(), "2Chr.1.1");
	});
	it("should handle translations with different book orders when setting the `versification_system` manually", () => {
		p.include_apocrypha(true);
		const tests = [["Genesis 1 to Exodus 2", "Gen.1-Exod.2", "Gen.1-Exod.2"], ["1 Esdras 1 to Tobit 2", "1Esd.1,Tob.2", "1Esd.1-Tob.2"], ["2 Esdras 3\u2014Tobit 5", "2Esd.3,Tob.5", "2Esd.3-Tob.5"]];
		for (const [query, kjv, nab] of tests) {
			p.set_options({
				versification_system: "default"
			});
			assert.deepEqual(p.parse("" + query).osis(), kjv);
			p.set_options({
				versification_system: "nab"
			});
			assert.deepEqual(p.parse("" + query).osis(), nab);
		}
	});
	it("should handle translations with different book orders in parsed strings", () => {
		p.include_apocrypha(true);
		const tests = [["Genesis 1 to Exodus 2", "Gen.1-Exod.2", "Gen.1-Exod.2"], ["1 Esdras 1 to Tobit 2", "1Esd.1,Tob.2", "1Esd.1-Tob.2"], ["2 Esdras 3\u2014Tobit 5", "2Esd.3,Tob.5", "2Esd.3-Tob.5"]];
		for (const [query, kjv, nab] of tests) {
			assert.deepEqual(p.parse(query + " KJV").osis(), kjv);
			assert.deepEqual(p.parse(query + " NAB").osis(), nab);
		}
	});
	it("should handle long strings", () => {
		const strings = [];
		for (let i = 1; i <= 1001; i++) {
			strings.push("John.1");
		}
		const string = strings.join(",");
		assert.deepEqual(p.parse(string).osis(), string);
		assert.equal(p.parse("Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Ps 1,Psalm 1").osis(), "Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1,Ps.1");
	});
	it("should handle weird invalid ranges", () => {
		p.set_options({
			book_alone_strategy: "first_chapter",
			book_sequence_strategy: "include",
			book_range_strategy: "include"
		});
		assert.equal(p.parse("Ti 8- Nu 9- Ma 10- Re").osis(), "Num.9,Matt.10-Rev.22");
		assert.equal(p.parse("EX34 9PH to CO7").osis(), "Exod.34.9,Phil-Col");
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10-Dan.12.13",
				translations: [""],
				indices: [0, 27]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan. Is a good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10-Dan.12.13,Isa.1",
				translations: [""],
				indices: [0, 31]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan. Is a (NIV) good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10-Dan.12.13,Isa.1",
				translations: ["NIV"],
				indices: [0, 39]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan (NIV). Is a good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10-Dan.12.13",
				translations: ["NIV"],
				indices: [0, 33]
			}, {
				osis: "Isa.1",
				translations: [""],
				indices: [35, 37]
			}
		]);
		p.set_options({
			book_alone_strategy: "ignore",
			book_sequence_strategy: "ignore",
			book_range_strategy: "ignore"
		});
		assert.equal(p.parse("Ti 8- Nu 9- Ma 10- Re").osis(), "Num.9,Matt.10");
		assert.equal(p.parse("EX34 9PH to CO7").osis(), "Exod.34.9,Col.4");
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan. Is a good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10",
				translations: [""],
				indices: [0, 20]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan. Is a (NIV) good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10",
				translations: ["NIV"],
				indices: [0, 39]
			}
		]);
		assert.deepEqual(p.parse("Proverbs 31:2. Vs 10 to dan (NIV). Is a (NIV) good").osis_and_indices(), [
			{
				osis: "Prov.31.2,Prov.31.10",
				translations: ["NIV"],
				indices: [0, 33]
			}
		]);
	});
	it("should handle ambiguous books", () => {
		assert.equal(p.parse("Ph 80").osis(), "");
		assert.equal(p.parse("Ph 1:4").osis(), "Phil.1.4");
		assert.deepEqual(p.parse("Ph 80 KJV").osis_and_translations(), []);
		assert.deepEqual(p.parse("Ph 1:4 KJV").osis_and_translations(), [["Phil.1.4", "KJV"]]);
		assert.deepEqual(p.parse_with_context("Ph 1:4 KJV", "Mark 2:3 NIV").osis_and_translations(), [["Phil.1.4", "KJV"]]);
		assert.deepEqual(p.parse_with_context("Ph 1:5", "Mark 2:3 NIV").osis_and_translations(), [["Phil.1.5", ""]]);
		assert.deepEqual(p.parse("Ph 1:6, Ma 1:1 NIV").osis_and_translations(), [["Phil.1.6,Matt.1.1", "NIV"]]);
		assert.deepEqual(p.parse("Ph 1:7 ESV, Ma 1:2 NIV").osis_and_translations(), [["Phil.1.7", "ESV"], ["Matt.1.2", "NIV"]]);
		assert.deepEqual(p.parse("Ph 3 ESV, Ma 3 NIV").osis_and_translations(), [["Phil.3", "ESV"], ["Matt.3", "NIV"]]);
	});
	it("should handle `single_chapter_1_strategy`", () => {
		p.set_options({
			book_range_strategy: "include"
		});
		assert.equal(p.parse("Jude 1").osis(), "Jude");
		assert.equal(p.parse("Jude 1:1").osis(), "Jude.1.1");
		assert.equal(p.parse("Jude 1-2").osis(), "Jude.1.1-Jude.1.2");
		assert.equal(p.parse("Jude 1:1-4").osis(), "Jude.1.1-Jude.1.4");
		assert.equal(p.parse("Titus 2-Philemon 1").osis(), "Titus.2-Phlm.1");
		assert.equal(p.parse("Titus 3-Philemon").osis(), "Titus.3-Phlm.1");
		p.set_options({
			single_chapter_1_strategy: "verse"
		});
		assert.equal(p.parse("Jude 1").osis(), "Jude.1.1");
		assert.equal(p.parse("Jude 1:1").osis(), "Jude.1.1");
		assert.equal(p.parse("Jude 1-2").osis(), "Jude.1.1-Jude.1.2");
		assert.equal(p.parse("Jude 1:1-4").osis(), "Jude.1.1-Jude.1.4");
		assert.equal(p.parse("Titus 2-Philemon 1").osis(), "Titus.2.1-Phlm.1.1");
		assert.equal(p.parse("Titus 3-Philemon").osis(), "Titus.3-Phlm.1");
	});
	it("should handle a `punctuation_strategy` switch", () => {
		assert.equal(p.parse("Matt 1, 2. 3").osis(), "Matt.1,Matt.2.3");
		p.set_options({
			punctuation_strategy: "eu"
		});
		assert.equal(p.options.punctuation_strategy, "eu");
		assert.equal(p.parse("Matt 2, 3. 4").osis(), "Matt.2.3-Matt.2.4");
		p.set_options({
			punctuation_strategy: "unknown"
		});
		assert.equal(p.options.punctuation_strategy, "eu");
		assert.equal(p.parse("Matt 2, 3. 4").osis(), "Matt.2.3-Matt.2.4");
		p.set_options({
			punctuation_strategy: "us"
		});
		assert.equal(p.options.punctuation_strategy, "us");
		assert.equal(p.parse("Matt 4, 5. 6 NIV, 7").osis(), "Matt.4,Matt.5.6,Matt.5.7");
		p.set_options({
			punctuation_strategy: "eua"
		});
		assert.equal(p.options.punctuation_strategy, "us");
		assert.equal(p.parse("Matt 4, 5. 6 NIV, 7").osis(), "Matt.4,Matt.5.6,Matt.5.7");
	});
	it("should allow setting grammar options", () => {

	});
});
